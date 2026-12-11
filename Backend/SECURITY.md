# EDAS security

## Secrets (required)
`appsettings.json` contains no secrets. The API refuses to start if the database connection or the JWT key is missing, or if the key is shorter than 32 characters.

**Development** (stored in your user profile, outside the repository):
```bash
cd Backend/Edas.Api
dotnet user-secrets set "ConnectionStrings:Edas" "Server=localhost\SQLEXPRESS;Database=edas;Trusted_Connection=True;TrustServerCertificate=True"
dotnet user-secrets set "Jwt:Key" "<at least 32 random characters>"
```
Optional SMTP settings for password-reset emails are listed in `Backend/README.md` (`Email:Password` is a secret too).
Generate a key, for example: `python -c "import secrets,base64;print(base64.b64encode(secrets.token_bytes(64)).decode())"`

**Production:** set the environment variables `ConnectionStrings__Edas`, `Jwt__Key` and (for email) `Email__Host`, `Email__User`, `Email__Password`, `Email__From`, `Frontend__BaseUrl`, and set `AllowedHosts` to the real host name.

> The values previously committed in `appsettings.json` must be treated as compromised: never reuse the old JWT key. Development uses Windows authentication (no database password); in production use a dedicated SQL login with rights only on the `edas` database.

## What protects the API
| Area | Protection |
|---|---|
| Passwords | PBKDF2 hashing (ASP.NET Identity); new or changed passwords need at least 10 characters with letters and digits, and not a common password |
| Brute force | 5 wrong passwords lock the account for 15 minutes (429); login is rate-limited per client IP (`RateLimit:LoginPerMinute`, 10 by default, 30 in Development) |
| User enumeration | Same message and the same hashing work for unknown emails and wrong passwords |
| Access tokens | JWT, 15 minutes, HMAC-SHA256, issuer, audience and lifetime validated with no clock skew |
| Refresh tokens | Random 64 bytes, stored only as SHA-256 hashes, single use (rotated on every refresh), 7-day limit. The web app receives them in an HttpOnly, SameSite=Strict cookie limited to `/api/auth`, so page scripts can never read them |
| Password reset | Link token of 32 random bytes, stored only as a SHA-256 hash, single use, expires after 30 minutes; a new request invalidates older links; a reset ends all sessions; the same response for every email (emails are queued, not sent on the request path); 3 requests per email and 20 per IP per 15 minutes |
| Duty reminders | Admin-only endpoints; the test email goes only to the caller (3 per minute per user); the simulate endpoint exists only in Development; HTML-encoded email bodies, no line breaks in header values, colleagues' names but never their addresses; stored errors are short with addresses masked |
| Token theft | Presenting an already-rotated refresh token ends all of that user's sessions |
| Credential changes | Changing a password or role ends that person's sessions; deleting a person deletes them |
| Authorization | Every endpoint requires a signed-in user by default; admin endpoints require the Admin role; faculty endpoints only ever use the caller's own id |
| Admin safety | An admin cannot demote or delete themselves, so at least one admin always remains |
| Input | Data annotations on every request (lengths, ranges, email, time ranges); EF Core parameterised queries |
| Errors | Problem details without stack traces; unexpected errors are logged server-side only |
| Headers | `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, a deny-all `Content-Security-Policy`, `Cache-Control: no-store`; HSTS and HTTPS redirection outside Development |
| CSV export | Cells starting with `= + - @` are prefixed so spreadsheets do not run them as formulas |
| Web app | Access token kept in memory only; no raw HTML rendering; a Content-Security-Policy is added to production builds |

## Configurable limits
The sign-in limits above are the defaults. They live in the `Auth` section of `appsettings.json` (`MaxFailedLogins`, `LockoutMinutes`, `RefreshReuseGraceSeconds`, `AccessTokenMinutes`, `RefreshTokenDays`) and can be overridden per environment, for example `Auth__LockoutMinutes=30`. Invalid values (zero, negative, or a refresh token shorter than the access token) stop the API at startup. Rate limits are under `RateLimit`, password-reset links under `PasswordReset`.

## Deployment notes
- Behind a reverse proxy, enable forwarded headers so rate limiting sees real client IPs.
- Test data is seeded only in Development; never run production with `ASPNETCORE_ENVIRONMENT=Development`.
- Follow-up: `react-router-dom` 6.x has two moderate advisories that do not affect EDAS (no user-controlled navigation, no server rendering); plan the upgrade to v7.
