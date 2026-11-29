# Email duty reminders: front end progress

| Phase | Scope | Gate |
|---|---|---|
| 1-4 | Back end (see `Backend/PROGRESS.md`) | PASS |
| 5 | Admin "Reminders" page (`/admin/reminders`, bell icon): summary cards, status/date/person filters, paged table with status badges, Retry on Failed rows (confirm, 422 reason in a toast), "Send test email to me", skeleton/empty/error states; Development-only "Simulate time" card; Faculty note on My Duties; live `DutyReminder` toast on the existing SignalR connection | PASS |

- Files: `src/api/reminders.js`, `src/pages/admin/reminders/RemindersPage.jsx`, `src/pages/admin/reminders/SimulateCard.jsx`; edited `navigation.js`, `App.jsx`, `components/ui/Badge.jsx` (Sent/Failed/Skipped tones), `pages/faculty/MyDuties.jsx`, `realtime/LiveNotifications.jsx`, `index.css`.
- Contract checked against `RemindersController` and `Dtos/ReminderDtos.cs`: paths, query (`status`, `date`, `staffId`, `page`, `pageSize`), body (`nowLocal`) and every response field match.
- `npm run build` clean, `npx eslint src` clean.
