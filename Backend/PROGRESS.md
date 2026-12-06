# EDAS Back End - Progress

| Phase | Scope | Gate |
|---|---|---|
| 1 | Foundation: solution, entities, DbContext, migration | PASS |
| 2 | Auth: JWT 15 min + rotating refresh 7 days, roles, error middleware | PASS |
| 3 | CRUD: generic base controller, 6 resources, DTO validation | PASS |
| 4 | Rules: EligibilityService + unit tests (8 tests) | PASS |
| 5 | Allocation: pure greedy core + one-transaction save (6 tests) | PASS |
| 6 | Roster changes: replace, publish, versioning, audit, SignalR hub | PASS |
| 7 | Views: roster filters, workload, vacancies, audit, CSV, my-duties | PASS |
| 8 | Seed, 7 scenarios, Postman (44 requests), VIVA.md, final audit | PASS |

## Environment
- .NET SDK pinned to 8.0.416 (`global.json`); dotnet-ef 8.0.11 as a local tool (`.config/dotnet-tools.json`).
- MySQL 8.0 in container `edas-mysql`, host port 3307, volume `edas-mysql-data`.
- API: `dotnet run --project Edas.Api --launch-profile http` on http://localhost:5080.

## Notes
- The schema now defines 13 tables (11 originally - the first prompt's "10 tables" was a miscount - plus LeaveRequests and PasswordResetTokens); `scripts/smoke.sh` checks all 13.
- Phase 2 Staff-token (403) check inserts its staff user with SQL (reusing the admin hash), so the Phase 2 gate does not depend on Phase 3.
- Generate reuses the single draft row (clears its assignments/vacancies) so audit rows pointing at the draft stay valid.
- Publishing gives the draft the next VersionNo, so the newest published roster always has the highest number.

## Final results (fresh database)
- `dotnet build`: 0 errors, 0 warnings. `dotnet test`: 14/14 passed. `scripts/smoke.sh`: 87/87 checks passed.
- Large dataset (`SEED_LARGE=1`, 60 staff, 120 slots, 240 duties): generate took 835 ms cold, 240-340 ms warm (target 5 s).
- Only EF-generated migration files contain `///` comments; no TODOs or regions in hand-written code.

## Extension: leave requests
- Table `LeaveRequests` (migration `AddLeaveRequests`), endpoints under `/api/leave-requests`, SignalR `LeaveRequested` (admins group) and `LeaveDecided` (staff group).
- Smoke Phase 9: 15 checks; full script 102/102 on a fresh database and on a repeat run. Postman folder "Leave Requests".

## Extension: forgot / reset password
| Phase | Scope | Gate |
|---|---|---|
| 1 | Table `PasswordResetTokens` (migration `AddPasswordResetTokens`), applied to `edas_test` only | PASS |
| 2 | `ResetToken` helper, `IEmailSender` (SMTP via MailKit, Development outbox), `EmailQueue` (Channel + hosted service), options; 11 unit tests (25 total) | PASS |
| 3 | `PasswordResetService`, `PasswordResetController` (3 anonymous endpoints), rate limits (3 per email, 20 per IP per 15 min) | PASS |
| 4 | `scripts/smoke-reset.sh` 20/20 on `edas_test` (port 5081); `scripts/smoke.sh` (now `DB` variable, 13 tables) all passed; `dotnet test` 25/25 | PASS |
| 5 | Front end pages (see `frontend/PROGRESS-RESET.md`) | PASS |
| 6 | Docs (VIVA, SECURITY, README, Postman "Password Reset" folder, 53 requests), 5081 stopped, `edas_test` dropped; port 5080 never stopped | PASS |

- Builds and tests use `-c Release` while the demo API on port 5080 runs from `bin/Debug`, so its files are never locked and it never has to be stopped (a restart would migrate `edas`).
- Schema is now 13 tables.

## Extension: email duty reminders
| Phase | Scope | Gate |
|---|---|---|
| 1 | Table `DutyReminders` (migration `AddDutyReminders`, 4 CHECK, UNIQUE(SlotId, StaffId, OffsetMinutes), INDEX(Status, DueAt)) applied to `edas_test` only; `ReminderOptions` (offsets, time zone with fallback); pure `ReminderPlanner`; 18 planner tests (43 total) | PASS |
| 2 | `ReminderEmail` composer, `ReminderService` (one projected candidate query, claim via UNIQUE key, send, Sent/Failed, SignalR `DutyReminder`), `ReminderWorker` (PeriodicTimer + TimeProvider, scope per tick, never throws); 7 composer/worker tests (50 total); on 5081 the worker logged "DutyReminders table does not exist yet" once per tick while the table was renamed and the API kept responding | PASS |
| 3 | `RemindersController` (Admin only): list, summary, retry, test (rate limit `reminder-test`, 3 per minute per user), simulate (Development only, 404 elsewhere); responds on 5081, Faculty 403 | PASS |
| 4 | `scripts/smoke-reminders.sh` on a fresh `edas_test` (port 5081, empty `Email__Host`, outbox only); `smoke.sh` (14 tables, 18 CHECK, 12 UNIQUE) and `smoke-reset.sh` still pass; `dotnet test` passes | PASS |
| 5 | Front end (see `frontend/PROGRESS-REMINDERS.md`) | PASS |
| 6 | VIVA (feature, flow diagram, design reasons, limitations, assumptions), README (config keys, outbox testing), SECURITY row, Postman "Reminders" folder (58 requests) | PASS |

- Schema is now 14 tables. The planner is pure (no database), so every timing rule is unit tested with fixed clocks.

## Change: MySQL to Microsoft SQL Server
- Provider: `Pomelo.EntityFrameworkCore.MySql` replaced by `Microsoft.EntityFrameworkCore.SqlServer` 8.0.11 (Design 8.0.11); `UseSqlServer` in `Program.cs`.
- Schema: the 7 MySQL migrations were replaced by one `InitialSqlServer` migration (still in Git history). CHECK constraints use `[name]` quoting; "(a) = (b)" checks became AND/OR; the one-draft rule is a filtered unique index (`IX_RosterVersions_OneDraft`) instead of the MySQL generated `DraftKey` column. Same counts: 14 tables, 18 CHECK, 12 unique, 3 cascades.
- Error codes: duplicate key 2601/2627 and missing table 208 (`SqlException`) instead of MySQL's.
- Data: every row of the MySQL `edas` database was copied into SQL Server `edas` with the same ids (row counts identical for all 14 tables). The MySQL container `edas-mysql` and its data were only read, never changed.
- Scripts: `smoke.sh`, `smoke-reset.sh`, `smoke-reminders.sh` use `sqlcmd` (variable `SQL_SERVER`, default `localhost\SQLEXPRESS`).
- Results on a SQL Server `edas_test`: `dotnet test` 50/50, `smoke.sh` 111/111, `smoke-reset.sh` 20/20, `smoke-reminders.sh` 27/27; `dotnet build` 0 warnings.

