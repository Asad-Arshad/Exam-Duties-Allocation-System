# EDAS back end

Run: `dotnet run --project Edas.Api --launch-profile http` (http://localhost:5080). Required secrets are described in `SECURITY.md`.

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

## Tests
- `dotnet test`: unit tests.
- `scripts/smoke.sh`: end-to-end checks (`BASE_URL`, `DB`).
- `scripts/smoke-reset.sh`: forgot/reset password checks (`BASE_URL`, `DB`, `OUTBOX`, `API_LOG`); needs Development without `Email:Host`.
