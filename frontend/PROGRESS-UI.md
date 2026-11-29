# EDAS UI Upgrade - Progress

## Inventory (before the upgrade)
- **Stack:** React 18, Vite 5, react-router 6, axios, @microsoft/signalr, Bootstrap 5.3 + react-bootstrap, Playwright (e2e).
- **Pages:** Login; Admin: Dashboard, Faculty, Rooms, Courses (generic `CrudPage`), Exam Sessions (+ room slots), Unavailability, Roster (table, workload, vacancies, audit, replace, publish, CSV), Leave requests; Faculty: My Duties, Leave.
- **Shared:** `CrudPage`, `FormModal`, `useLookups`, `LeaveStatusBadge`, `leavePeriod`, `useGet`, `errors.js`, `AuthContext`, `ProtectedRoute`, `RealtimeProvider` (one SignalR connection + toasts), `useHubEvent`, `LiveNotifications`.
- **Missing vs target:** design tokens, dark theme, app shell (sidebar, top bar, connection dot, user menu), UI kit (`src/components/ui`), icons, charts, skeletons, empty/error states with Retry, confirm dialogs (pages used `window.confirm`), table search/sort/pagination, drawer forms, roster schedule view and drag and drop, dashboard stats and chart, My Duties hero, 404 page, per-route titles.

## Library decisions
- Bootstrap 5.3 is already installed and has native `data-bs-theme` dark mode, so tokens are CSS variables on top of it; Tailwind is not added.
- react-bootstrap already provides Modal, Offcanvas, Tabs and Toast (Esc, focus trap, ARIA), so react-hot-toast is not added.
- Added: `lucide-react` (icons), `recharts` (charts).

## Steps
| Phase | Step | Status |
|---|---|---|
| 1 | Inventory | done |
| 1 | Tokens + light/dark theme (`index.css`, `hooks/useTheme`, `useStoredState`) | done |
| 1 | Toast system (`ui/ToastProvider`, `useToast`); `RealtimeProvider` exposes connection status, one connection per user id | done |
| 1 | UI kit: Button, Badge/StatusBadge, Avatar, Skeleton, EmptyState, ErrorState, Async, Panel, PageHeader, ConfirmDialog, Drawer, Field, SearchInput, DataTable, Pagination | done |
| 1 | App shell: collapsible sidebar (remembered), mobile slide-over, top bar (title, live dot, theme toggle, user chip, Logout), 404 page | done |
| 1 | Gate: build clean, eslint clean, GET field check | PASS |
| 2 | Login: split layout, show/hide password, inline error, loading, dev-only demo chips | done |
| 2 | Dashboard: count-up stat cards, workload chart with max-duty marks, vacancy summary, quick actions; vendor chunks split | done |
| 2 | CrudPage: search ("/" shortcut), sort, pagination, drawer form with inline required checks, ConfirmDialog delete (409 inline), toasts, skeleton/empty/error | done |
| 2 | e2e helpers updated for the confirm dialog and stat cards (not run: they create data) | done |
| 2 | Gate: build clean, eslint clean, GET field check | PASS |
| 3 | Roster: version bar (badges, dates, read-only note), Generate confirm + result banner, Publish dialog with vacancy warning, Export CSV toast | done |
| 3 | Schedule view (date -> time -> room slot cards, required vs assigned bar, avatar chips, short slots highlighted) + Table view toggle (remembered) | done |
| 3 | Filters with active chips and Clear; searchable Replace dialog with inline 422; drag a person (rail or chip) onto a chip to replace | done |
| 3 | Tabs: Workload (chart + table with max and load), Vacancies, Audit timeline; roster e2e test updated (not run) | done |
| 3 | Gate: build clean, eslint clean, GET field check (audit fields checked against `AuditDto`, list is empty) | PASS |
| 4 | Faculty Leave: form panel with inline checks, toast on send, status badges, rejected note highlighted, Cancel via ConfirmDialog | done |
| 4 | Admin Leave: avatar cards, Approve (loading) / Reject dialog, toasts, affected-duties dialog with Go to roster; sidebar pending badge kept | done |
| 4 | My Duties: next-duty hero with relative label, stat cards, Upcoming/Past toggle, duties grouped by date | done |
| 4 | Live toasts titled per event; single connection per user id; e2e tests updated (not run) | done |
| 4 | Gate: build clean, eslint clean, GET field check (empty lists checked against back-end DTOs) | PASS |
| 5 | Audit: removed unused CSS and `LeaveStatusBadge.jsx`; StatCard moved to the UI kit; no console.log/TODO; no unimported files | done |
| 5 | Playwright screenshots (light/dark, 1366 px and 375 px, all main pages): no page errors, no horizontal overflow; fixed double dot on icon badges, dark-mode delete colour, 2-column mobile stats | done |
| 5 | README UI section, NOTES.md | done |
| 5 | Gate: build clean, eslint clean, GET field check, screenshots reviewed | PASS |
| 6 | Visual identity: paper/ink palette, serif + DIN type, nav sections, dashboard hero with coverage ring, admit-card motif, animated login timetable, staggered reveals, favicon; screenshots reviewed in both themes | done |
| 7 | Coach marks on every page (auto first visit, ? replay, sidebar progress, keyboard, skip missing steps), page icons, cursor glow, empty-state art, publish stamp; tours walked in Playwright | done |
| 8 | Hover-to-open sidebar rail (no scrollbar collapsed), Exam IQ offline study chatbot with revision-plan builder, draggable launcher, Exam IQ tour; checked in Playwright | done |
| 9 | Exam IQ replaced by Exam Duties IQ: EDAS how-to help by role + live answers (GET only) with page buttons; tour copy updated; Q&A checked in Playwright | done |
| 10 | Exam Duties IQ: ~45 how-to topics (flows, step guides, troubleshooting), typo-tolerant matching, did-you-mean, numbered steps; 45 offline + 13 live questions checked | done |
| 11 | Login redesign: aurora brand panel, cycling headline, animated allocation board with floating chips, admit-card form (icons, caps-lock warning, shake on error, theme toggle, demo stubs) | done |
| 12 | Login: no page scroll on desktop (fits 1280x650 to 1920x1080), yellow admit strip removed, glowing animated card border, greeting, demo divider, trust row, live activity feed, large-screen scaling | done |
| 13 | Login: demo buttons, help line and trust labels removed; pointer spotlight + board tilt, seat tooltips, replay, card tilt + glare, live name greeting, email check, Enter hint, success state; fits all tested sizes incl. phone | done |
| 14 | Login: dark-glass glowing chips and live-activity card (gradient border, countdown), drifting particles, glowing seats, Forgot password button (placeholder message until the back end exists) | done |
| 15 | Login floating cards redesigned as one consistent stat-card style (solid navy, hairline border, tinted icon tile, value + label, slim accent line); live activity card matches | done |
| 16 | Interactivity: Ctrl+K command palette, notification centre with unread badge, clickable dashboard stat cards, decluttered phone top bar, tour + IQ updated | done |
| 17 | Upcoming-exams timeline on the dashboard, clickable workload bars, roster day navigator with collapsible days, press feedback on buttons, tour updated | done |
| 18 | Simpler login: no particles, floating cards or activity feed; static background glows; one interactive board + feature row; fixed theme-button position and card glow | done |
| 19 | Login: coloured allocation table removed; interactive feature list (auto-advancing, hover/click/focus to open, timer line); rotating word spacing fixed | done |
| 20 | Roster schedule redesign: summary bar, day headers with date tile and totals, sessions on a timeline (course shown once), compact room cards with seat dots, People panel with duty counts | done |
| 21 | Roster room side panel: click a room for seats, editable invigilators required (stepper + save + generate prompt), why seats are empty, people with Replace; tour and IQ updated | done |
