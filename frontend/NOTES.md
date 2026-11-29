# UI upgrade notes

## Choices made without asking
- Kept Bootstrap/react-bootstrap (already installed) instead of adding Tailwind or react-hot-toast; tokens override Bootstrap variables, and react-bootstrap supplies Modal, Offcanvas, Tabs and Toast.
- Added only `lucide-react` and `recharts`. Vendor code is split into `vendor`, `charts` and `realtime` chunks so the build has no size warning.
- Silenced one Rollup warning that comes from inside `@microsoft/signalr` (a misplaced PURE annotation); every other warning is still reported.
- Roster: Schedule view is the default; the Schedule/Table choice is remembered per browser. The Schedule view loads the whole version and applies filters on screen so the required vs assigned counts stay true; the Table view still sends filters to the API.
- Required invigilators per slot = assigned rows + `missing` from `/rosters/{id}/vacancies` (both from the API; no rule is computed in the front end).
- Roster actions keep the result summary in the page banner and show a short toast, so the two never repeat the same sentence.
- Table pages default to 25 rows per page (10/25/50).
- Delete and cancel confirmations now use an in-app dialog instead of `window.confirm`; the e2e tests were updated to match (see below).
- Kept `FormModal.jsx` as the file name (it now renders a side drawer) because renaming through git was not allowed.

## Visual identity ("exam hall")
- Warm exam-paper background with a faint ruled grid, ink-navy sidebar, cobalt-ink accent, marigold highlight. Semantic colours (green/amber/red) are unchanged.
- Fonts come only from the operating system, nothing is downloaded: serif headings (Iowan Old Style / Palatino Linotype / Georgia), DIN-style figures (Bahnschrift), Segoe UI body text.
- Admit-card motif: slot cards have a perforated tear line; My Duties shows the next duty as an admit card with a room stub. Dashboard opens with a greeting panel and a seat-coverage ring (assigned / (assigned + missing), both from the API).
- Chart colours re-validated for the new surfaces (cobalt bars, amber max marks).

## Coach marks (first-visit tours)
- Every page has a short guided tour (`src/tour/tours.js`) that starts on the first visit; finished or skipped pages are remembered in localStorage (`edas.toursSeen`). The "?" button in the top bar and the sidebar "Getting started" card replay the current page's tour.
- Steps point at `data-tour` attributes; a step whose element is not on screen (no data yet, or desktop-only on a phone) is skipped automatically.
- Tours never start automatically in automated browsers (`navigator.webdriver`), so the Playwright tests are not blocked by the overlay.
- Extras: page-header icon tiles, a cursor-following glow on cards, exam-paper empty-state illustrations, and a "Published" stamp after publishing.

## Hover sidebar
- On desktop the sidebar is a 72px icon rail; it opens over the page (content never shifts) while hovered, or when a link has keyboard focus, and closes when the pointer leaves. The collapsed rail has no scrollbar. The old collapse button and its saved setting were removed. Link text only fades out, so links keep their accessible names.

## Exam Duties IQ (in-app assistant)
- `src/examiq/`: a rule-based assistant about EDAS itself, with no API key and no AI service. It answers in two ways:
  - How-to help from `knowledge.js`: about 45 topics including end-to-end flows (admin, faculty, leave), step-by-step guides, how the allocator decides, what regenerating or editing a published roster does, troubleshooting, and every screen. Filtered by role, with numbered steps and buttons that open the right page. Faculty asking about admin tasks are told an admin does it.
  - `match.js` corrects typos against the assistant's vocabulary ("rouster" -> "roster"), matches keywords with small filler words in between, and offers "did you mean" suggestions when unsure. Answers about allocation follow the back end (`AllocationService`): hardest slots first, fewest hours first, one draft that is replaced on regenerate.
  - Live answers from `liveAnswers.js` using the signed-in user's permissions and GET requests only. Admin: vacancies, workload, roster status, pending leave, counts, unavailability, who is on duty on a date ("2030-03-04", "6 March"), and a named faculty member's duties. Faculty: next duty, own duties and hours, own leave status.
- The launcher can be dragged anywhere (mouse, touch, or arrow keys; Shift moves further); its position is saved in localStorage (`edas.examIqPosition`) and kept inside the window. The panel opens above, below or beside it, wherever it fits.
- Its own coach-mark tour (`exam-iq` in `tours.js`) runs the first time it is opened and can be replayed from the "?" in its header.
- Like the automatic tours, the launcher is not shown in automated browsers so it never covers elements the e2e tests click.

## e2e tests
- `tests/e2e/*` were updated for the new UI (confirm dialogs, Table view toggle, stat cards, duty cards, audit timeline). They were **not run**: they generate, publish, replace and create data, which this work was not allowed to do.

## Back end changes that would help (not made; ./Backend is read-only for this work)
- No "current user" endpoint and no name claim in the JWT. Faculty get 403 on `/api/staff/{id}`, so the top bar shows the user's name only for admins (looked up in `/api/staff`); faculty see "Faculty member".
- Roster rows carry no slot id or required count, so the Schedule view joins rows and vacancies by date, start time, course code and room. A `slotId` and `required` on `RosterRowDto` would make this direct.

## Login redesign (choices made without asking)
- Removed the "Forgot password?" button: the brief forbids features without back-end support.
- Demo chips were removed from the login page at the user's request; the seeded accounts remain in `tests/e2e/helpers.js`.
- After a successful sign-in the app redirects immediately, as the original login did (the short "Welcome!" success state was dropped).
- 401 shows "Incorrect email or password."; 5xx shows a friendly "server is not responding" line; other errors use the existing `errorMessage()` text. The e2e auth test now expects the new 401 wording.
- "Remember me" stores only the email (`edas.rememberedEmail` in localStorage) after a successful sign-in; unticking it removes it.
- The login CSS lives in `src/index.css` like the rest of the app (no new files or dependencies).

- Login theme toggle uses `outline-secondary btn-icon` (the topbar uses ghost) because on mobile it floats over the navy brand panel and needs a surface fill.
- Added `--app-on-dark: #fff` so brand-panel text uses a token; the remember-me checkbox keeps a scoped token override because Bootstrap compiles its checked colour.
