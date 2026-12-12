# EDAS Back End - Viva Sheet

| Req | File -> method |
|---|---|
| FR-01 role login & permissions | `AuthService.Login`, `TokenService.CreateAccessToken`; `[Authorize(Roles="Admin")]` on `CrudController`, `RostersController` |
| FR-02 staff & availability | `StaffController`, `UnavailabilitiesController` -> `CrudService` + `StaffMap` / `UnavailabilityMap` |
| FR-03 duty limits | `StaffMap.Update` (MaxDuties) -> `EligibilityService.Check` (AtLimit) |
| FR-04 exam sessions | `SessionsController` -> `SessionMap` |
| FR-05 invigilators per room | `SlotsController` -> `SlotMap` (Slot.Required) |
| FR-06 automatic allocation | `AllocationService.Generate` -> `Allocate` |
| FR-07 fair hours | `AllocationService.Fill` (rank by total hours, then count, then id) |
| FR-08 unfilled duties | `AllocationService.Fill` (VacancyInfo) -> `RosterQueryService.Vacancies` |
| FR-09 validated replacement | `RosterService.Replace` -> `Validate` |
| FR-10 roster views & workload | `RosterQueryService.View`, `Workload` |
| FR-11 draft, publish, export | `RosterService.SaveDraft`, `Publish`; `RosterQueryService.Csv` |
| FR-12 versions & change log | `RosterService.ReplaceInNewVersion`, `ReplaceAudit`; `RosterQueryService.Audit` |
| BR-01 no overlap | `EligibilityService.Overlap` / `Check` |
| BR-02 unavailable staff | `EligibilityService.Check` (Unavailable) |
| BR-03 max duties | `EligibilityService.Check` (AtLimit) |
| BR-04 vacancies visible | `AllocationService.Fill` -> Vacancies table -> `GET /rosters/{id}/vacancies` |
| BR-05 balancing is an objective | `AllocationService.Fill` ranks only staff whose Check is None |
| BR-06 same rules for replacement | `RosterService.Validate` calls `EligibilityService.Check` |
| Extension: leave requests | `LeaveService.Create`, `Cancel`, `Approve` (adds unavailability, returns affected duties), `Reject`; `LeaveRequestsController` |
| Extension: forgot / reset password | `PasswordResetController` -> `PasswordResetService.RequestReset`, `EnsureUsable`, `Reset`; `ResetToken.Create`, `IsUsable`; `EmailQueue` -> `IEmailSender` |
| Extension: email duty reminders | `ReminderWorker.Tick` -> `ReminderService.RunOnce` -> `ReminderPlanner.Plan` -> `ReminderEmail.Compose` -> `IEmailSender`; `RemindersController` (list, summary, retry, test, simulate) |

**Allocation algorithm.** Load staff, slots and unavailabilities once. Sort slots by how many staff are eligible when nobody has a duty (fewest first), then date, start, id.
For each slot, run `Check` for every Faculty user against the running duties; keep those with `Block.None`.
Rank them by total hours, then duty count, then staff id (deterministic), and take `Required` people.
A course can identify a faculty teacher. Allocation and manual replacement both pass that teacher to `EligibilityService.Check`, which excludes the teacher from that course's exam and records an own-course reason for vacancies. Courses without a teacher keep the existing eligibility rules.

If too few, record a vacancy with the missing count and how many staff were blocked as Unavailable, OwnCourse, Overlap or AtLimit.
Rules are never broken to fill a slot; the draft, assignments and vacancies are saved in one transaction.

**How BR-06 is guaranteed.** There is exactly one rule method, `EligibilityService.Check`, a pure function with no DB access.
Allocation calls it in `Fill`; replacement calls it in `RosterService.Validate` with the version's other duties of the new staff.
Both paths therefore apply the same order: unavailable, overlapping duty, duty limit.
Replacement only adds checks that do not exist in allocation (role must be Faculty, not already in the slot).
Unit tests cover `Check`; smoke scenario 7 proves a clashing replacement gets 422.

**Mutable draft vs immutable published snapshot.** Only one draft can exist (unique index `IX_RosterVersions_OneDraft` filtered to `[Status] = 'Draft'`).
Draft rows are edited only after `EnsureDraft` confirms the status; publishing sets `Status` and `PublishedAt` (DB CHECK ties them).
A published version is never updated or deleted: a change copies all its assignments and vacancies into version N+1 with the swap applied.
Copy, swap and audit row are one transaction; only the latest published version may be changed.
The smoke test compares version N before and after and finds it byte-for-byte identical.

**Token rotation.** Login returns a 15-minute JWT (claims sub, role) and a random 64-byte refresh token valid for 7 days.
Only the SHA-256 hash of the refresh token is stored. Each refresh marks the old token revoked and issues a new pair.
A revoked, expired or unknown token returns 401, so a stolen token works at most once. Logout revokes the supplied token.
Clock skew is zero, so access tokens expire exactly on time; SignalR reads the JWT from `access_token` on `/hubs` requests.

**Forgot / reset password.** `POST /api/auth/forgot-password` creates 32 random bytes (`RandomNumberGenerator`), sends them as URL-safe Base64 in a link and stores only their SHA-256 hash in `PasswordResetTokens` (13th table: FK to Staff with restrict, unique hash, index on StaffId, CHECK `ExpiresAt > CreatedAt`).
A new request marks the user's older unused tokens as used. `ResetToken.IsUsable` (not used, not expired, 30 minutes by default) is pure and unit tested.
`POST /api/auth/reset-password` runs in one transaction: find the token by hash, check `IsUsable`, claim it with a conditional update (`UsedAt IS NULL`, so two parallel requests cannot both win), mark the user's other unused tokens used, hash the new password with `IPasswordHasher`, save.
Because `PasswordHash` changed, `AppDbContext.RevokeSessionsOnCredentialChange` revokes all of that user's refresh tokens in the same save, so every session ends.
Security properties: hashed, single-use, expiring token; no account enumeration (same 200 body for every email, and emails are queued on a `Channel` and sent by a hosted service, so SMTP time never shows in the response); rate limits (3 requests per email and 20 per IP per 15 minutes, 429 problem details); invalid, used and expired tokens all get the same 400 message; secrets (SMTP password, JWT key, connection string) live only in user-secrets or environment variables.
Email: `SmtpEmailSender` (MailKit, STARTTLS) when `Email:Host` is set; otherwise `DevOutboxEmailSender` in Development (writes `Edas.Api/outbox/*.txt`); with neither, an error is logged and the API keeps running.

**Email duty reminders.** Every teacher gets an email 45 and 30 minutes before each duty (`Reminders:OffsetsMinutes`), naming the paper, room, date, times, duty length and the other teachers in that room.
```
ReminderWorker (BackgroundService, PeriodicTimer every TickSeconds, new DI scope per tick, try/catch: never crashes the API)
  -> ReminderService.RunOnce(nowUtc)
       1. Duties: ONE projected query over the latest PUBLISHED version's assignments starting in (now, now + 45 min]
          (slot, session, course, room, staff, plus the other staff names in the same slot)
       2. Existing DutyReminders rows for those slots
       3. ReminderPlanner.Plan(duties, rows, now, options)   pure, no database, unit tested
            -> SendReminder(duty, offset, minutesLeft) | SkipReminder(duty, offset, "superseded")
       4. Send: insert/reuse row as Pending (UNIQUE key = claim) -> IEmailSender.SendAsync(ReminderEmail.Compose(...))
                -> Sent + SentAt, or Failed + AttemptCount + short LastError -> SignalR "DutyReminder" to staff-{id}
          Skip: row saved as Skipped with the reason
```
- Keyed by slot and person, not by assignment: a replacement copies every assignment into a new version with new ids, but the duty (slot) and the person stay the same, so a sent reminder is never repeated after an unrelated change.
- Computed from the latest published roster at send time: drafts and older versions never send; after a replacement the new teacher gets the next reminders and the old teacher gets none, with no clean-up code.
- Catch-up rule: if several offsets are due at once (the API was down), only the smallest is sent and the larger ones are saved as Skipped "superseded", so nobody gets two emails together; the email states the real minutes left.
- Time zones: exam dates and times are stored without a zone; `ReminderOptions.ToUtc` converts them from `Reminders:TimeZoneId` (Asia/Karachi, falling back to the Windows id "Pakistan Standard Time"). All clocks come from `TimeProvider`, so tests use a fake clock.
- Idempotency: UNIQUE(SlotId, StaffId, OffsetMinutes) means a second run (or a second process) cannot insert the same reminder; the duplicate-key error is treated as "already claimed". Sent and Skipped rows are final; Failed rows retry after `RetryAfterMinutes` up to `MaxAttempts`; a Pending row older than 5 minutes (crash mid-send) is retried.
- Security: Admin-only endpoints (Faculty 403); the test email goes only to the caller and is rate limited (3 per minute per user); simulate exists only in Development (404 elsewhere); every dynamic value in the HTML is encoded and line breaks are removed from header values; emails list colleagues' names, never their addresses; `LastError` is at most 200 characters with addresses masked.
- Limitations: reminders are sent only while the API is running (a duty whose window passed during downtime gets at most the smallest still-due reminder); delivery depends on SMTP and can land in spam; one API process is assumed (the UNIQUE key prevents duplicates, but a second process could retry the same stale row).

**Deleting exam sessions (soft delete).** `DELETE /api/sessions/{id}` goes to `SessionService.Delete`. A session that no roster, vacancy, change log or reminder refers to is removed for real. A used one is kept and flagged `ExamSessions.IsDeleted = true` (migration `AddSessionSoftDelete`), because published rosters are permanent history and restrict FKs would otherwise block the delete (409).
`AppDbContext` adds a global query filter `!IsDeleted` on `ExamSession`; every query that reaches a session through `Slot.ExamSession` (session list, roster views, workload, vacancies, My Duties, allocation, replacement checks, reminders) therefore skips it automatically, so its duties disappear and no reminders are sent. EF's warning about filtering the required end of a relationship is ignored on purpose in `Program.cs`.

Admins list archived sessions with `GET /api/sessions/deleted` and restore one with `POST /api/sessions/{id}/restore`. The service bypasses the global filter and checks the course and start time for conflicts before making the session visible again.

Restoring a session also brings back its duties in existing roster versions, so faculty see them again under My Duties.

**Assumptions**
- The schema has 14 tables: the original 11 (the first prompt's "10 tables" was a miscount), plus `LeaveRequests`, `PasswordResetTokens` and `DutyReminders`.
- Password hashing lives in `StaffMap` (service layer), so `StaffController` needs no overrides; on update a missing password keeps the old one.
- Generate reuses the existing draft row (clears its rows) because audit rows reference it with a restricting FK.
- Publishing gives the draft the next VersionNo so the newest published roster always has the highest number.
- An unknown or non-Staff `newStaffId` is a business-rule rejection (422).
- Logout with an unknown token returns 204; refresh tokens travel in the JSON body as the spec states.
- The database is Microsoft SQL Server (Express, `localhost\SQLEXPRESS`, Windows login) through `Microsoft.EntityFrameworkCore.SqlServer`; it replaced MySQL so the data can be viewed in SSMS. The schema is one migration, `InitialSqlServer` (14 tables, 18 CHECK, 12 unique indexes, 3 cascades); the old MySQL migrations remain in Git history.
- `Jwt:Key` in appsettings is a development placeholder.
- Large dataset: 60 staff, 10 days x 3 sessions x 4 rooms = 120 slots needing 2 each.
- Password reset reuses the existing `StrongPassword` rule (10+ characters, letters and digits, not a common password), so the fallback rule (8 characters, not equal to the email) does not apply.
- Session revocation on reset reuses the existing `AppDbContext` hook instead of a second revocation query; a successful reset also clears the login lockout.
- The per-email limit lives in `PasswordResetService` (a `PartitionedRateLimiter` keyed by the lower-cased email) because the email is in the request body; the per-IP limit is an endpoint policy.
- A staff member with reset tokens cannot be deleted (restrict FK, 409), exactly like one with refresh tokens.
- The repository-root README and .gitignore are outside the allowed folders, so email setup is in `Backend/README.md` and `outbox/` is ignored by `Edas.Api/.gitignore`.
- Leave: "today" is the server's local date; approving adds a 00:00-23:59:59 unavailability per leave day (skipping days that already have one), so allocation and replacement respect it through the same `Check`.
- "Coordinator" in the reminders spec is the existing Admin role (role strings unchanged).
- A slot or person with reminder rows cannot be deleted (restrict FKs, 409), as the spec asked for restrict.
- "Sent/Failed/Skipped today" counts rows whose last attempt (or creation) is at or after local midnight; "due in the next 24 hours" counts unsent (duty, offset) pairs whose send time falls in that window.
- Retry resets a Failed row's attempts to 0 (it stays Failed) so the next tick sends it; it returns 204.
- `GET /api/reminders` takes `page` (default 1) and `pageSize` (default 25, at most 100) and sorts newest first by id.
