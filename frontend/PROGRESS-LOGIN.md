# Login redesign - progress

## What exists (read before changing)
- **Page:** `src/pages/Login.jsx` (route `/login`) with `src/pages/login/` parts: `BrandPanel`, `FeatureList`, `RotatingWord`, `PasswordInput`.
- **Behaviour to keep:** `useAuth().login(email, password)` posts `{ email, password }` to `/api/auth/login` (AuthContext); after success `navigate(homeFor(user), { replace: true })` (Admin -> `/admin`, Faculty -> `/my-duties`); a signed-in user visiting `/login` is redirected the same way. Errors go through `errorMessage()` in `src/api/errors.js`.
- **Theme:** `useTheme()` (`src/hooks/useTheme.js`) toggles `data-bs-theme` on `<html>`, remembered in localStorage; tokens are CSS variables in `src/index.css` (`--app-accent`, `--app-marigold`, `--app-surface`, ...).
- **Styling:** Bootstrap 5.3 + react-bootstrap, one global `src/index.css` with app tokens; icons from `lucide-react`. UI kit in `src/components/ui` (`Button` with loading state, `Field`).
- **Demo accounts:** the current page has no demo chips (removed earlier); the seeded accounts used before (and in `tests/e2e/helpers.js`) are Admin `admin@edas.test` and Faculty `ali@edas.test`.

## Steps
| Phase | Step | Status |
|---|---|---|
| 1 | Inventory | done |
| 1 | Old login CSS and parts removed (`FeatureList`, `RotatingWord`, `PasswordInput`, `usePointerVars`); new shell `Login.jsx`, `BrandPanel` skeleton, inline-SVG `LogoMark`, split layout 55/45 collapsing below 1024px, gradient + slow glow + dot grid, theme toggle top-right | done |
| 1 | Gate: build clean, eslint clean | PASS |
| 2 | Brand content: headline, supporting line, live-preview mini roster (floating, one pulsing row, Draft/Published badges), three feature highlights, staggered entrance, reduced-motion fallback, short-height trimming | done |
| 2 | Gate: build clean, eslint clean | PASS |
| 3 | Form: `LoginForm`, `IconField`, `PasswordField`, `DemoChips`; icons, show/hide, blur + submit validation, Caps Lock note, Remember me (email only), loading spinner with disabled fieldset, friendly alert (401 -> 'Incorrect email or password.'), shake, DEV demo chips, access line; e2e auth test updated for the new 401 text | done |
| 3 | Payload check: same `login(email, password)` call; AuthContext/API client unchanged (`git diff` empty) | done |
| 3 | Live POST check: Vite proxy returned 500 because the API cannot reach MySQL (`edas-mysql` container not running; not started per rules) | blocked |
| 3 | Gate: build clean, eslint clean | PASS |
| 4 | Review: screenshots at 1280/768/360 in light and dark plus validation and alert states; no horizontal scroll; text contrast >= 6.3:1 (light) and >= 7.2:1 (dark); keyboard order, focus rings, show/hide and demo chips checked | done |
| 4 | Fixed: card vanished after a failed sign-in (shake end replayed the entrance animation) - entrance moved to a wrapper; friendlier 5xx message | done |
| 4 | NOTES.md and README updated; old login code and CSS removed | done |
| 4 | Gate: build clean, eslint clean | PASS |
