# EDAS back end

Run: `dotnet run --project Edas.Api --launch-profile http` (http://localhost:5080). Required secrets are described in `SECURITY.md`.

Database: Microsoft SQL Server Express (`localhost\SQLEXPRESS`, Windows login, database `edas`). In Development the API applies the migration and seeds an empty database on startup. Open it in SSMS with server name `localhost\SQLEXPRESS` and Windows Authentication.

Outside Development, set `Database__MigrateOnStartup=true` to apply pending migrations before the API accepts requests. The default is false. Only Development seeds sample users and exam data.

## Email (password reset)

Reset links and "password changed" notices are sent by a background queue, so a slow or failing mail server never delays a response.

| Key | Default | Notes |
|---|---|---|
| `Email:Host` | (empty) | SMTP server; when empty, Development writes emails to `Edas.Api/outbox/` instead |
| `Email:Port` | `587` | STARTTLS |
| `Email:User` | (empty) | SMTP login |
| `Email:Password` | (empty) | Secret: user-secrets or environment variable only |
| `Email:From` | `Email:User` | Sender address |
| `Email:FromName` | `EDAS` | Sender name |
| `Frontend:BaseUrl` | `http://localhost:5173` | Reset links point to `{Frontend:BaseUrl}/reset-password?token=...` |
| `PasswordReset:TokenMinutes` | `30` | Link lifetime |
| `RateLimit:ResetPerEmail` / `RateLimit:ResetPerIp` | `3` / `20` | Requests per 15 minutes |

**Gmail** (needs 2-Step Verification and an app password from https://myaccount.google.com/apppasswords):
```bash
cd Backend/Edas.Api
dotnet user-secrets set "Email:Host" "smtp.gmail.com"
dotnet user-secrets set "Email:Port" "587"
dotnet user-secrets set "Email:User" "<your-address>@gmail.com"
dotnet user-secrets set "Email:Password" "<16-character app password>"
dotnet user-secrets set "Email:From" "<your-address>@gmail.com"
```
Production: use the environment variables `Email__Host`, `Email__Port`, `Email__User`, `Email__Password`, `Email__From` and `Frontend__BaseUrl`.

**Without SMTP (Development):** leave `Email:Host` unset. Each email is saved as a `.txt` file in `Backend/Edas.Api/outbox/` (git-ignored) and printed in the API console, so you can open the reset link from there. Outside Development with no `Email:Host`, the API logs an error and sends nothing.

To go back to the outbox after configuring Gmail: `dotnet user-secrets remove "Email:Host"`.

## Email duty reminders

A background worker emails every teacher 45 and 30 minutes before each duty in the latest published roster (through the same email sender as password reset).

| Key | Default | Notes |
|---|---|---|
| `Reminders:Enabled` | `true` | Turns the worker off when `false` |
| `Reminders:OffsetsMinutes` | `[45, 30]` | Minutes before the duty; the smallest is the "final reminder" |
| `Reminders:TickSeconds` | `60` | How often the worker checks |
| `Reminders:MinLeadMinutes` | `5` | Duties starting sooner than this get no email |
| `Reminders:MaxAttempts` / `Reminders:RetryAfterMinutes` | `3` / `1` | Retries for failed sends |
| `Reminders:TimeZoneId` | `Asia/Karachi` | Zone of the exam dates and times (falls back to `Pakistan Standard Time`) |
| `RateLimit:ReminderTestPerMinute` | `3` | "Send test email to me" per user per minute |

**Test with the Development outbox:** leave `Email:Host` empty (or override it with an empty environment variable `Email__Host=`), generate and publish a roster, then open Admin > Reminders and use "Simulate time" (Development only), for example 08:15 on the day of a 09:00 duty. Each reminder appears as a `.txt` file in `Edas.Api/outbox/`. `scripts/smoke-reminders.sh` automates this against a test instance.

## Tests
- `dotnet test`: unit tests.
- `scripts/smoke.sh`: end-to-end checks (`BASE_URL`, `DB`, `SQL_SERVER`; needs `sqlcmd`).
- `scripts/smoke-reset.sh`: forgot/reset password checks (`BASE_URL`, `DB`, `OUTBOX`, `API_LOG`); needs Development without `Email:Host`.
- `scripts/smoke-reminders.sh`: duty reminder checks (`BASE_URL`, `DB`, `OUTBOX`); needs Development with an empty `Email:Host` and a fresh database.
