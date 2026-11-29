# Front end - Forgot / reset password

| Step | Scope | Status |
|---|---|---|
| A | `AuthShell` (shared sign-in frame), `PasswordField` takes id/label/autoComplete, "Forgot password?" link on Login, ExamIQ help text | done |
| B | `/forgot-password` page, `api/passwordReset.js`, client password rules | done |
| C | `/reset-password` page (validate, form, strength meter, checklist, expired/success states), public routes, styles | done |

Phase 5 gate: `npm run build` clean, `npx eslint src` clean, endpoint paths, body fields and error shapes checked against `PasswordResetController` and `PasswordResetDtos`. PASS

## Phase 6
- Playwright (local devDependency, Edge) screenshots of Login, /forgot-password and /reset-password in light and dark at 1280px and 360px, with every `/api` call mocked in the browser: no horizontal scroll at 360px, token removed from the address bar, no console errors.
- Fixed: on screens narrower than 1024px the brand header stretched on short pages; `.signin` now uses `grid-template-rows: auto 1fr` there.
- Final gate: `npm run build` clean, `npx eslint src` clean.
