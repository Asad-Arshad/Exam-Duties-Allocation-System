# Login theme alignment

Goal: the Login page uses the same tokens and shared components as the rest of the app, in light and dark themes.
The layout, behaviour and features stay the same.

## Token inventory (src/index.css)

| Group | Tokens / rules |
| --- | --- |
| Surfaces | `--app-bg`, `--app-surface`, `--app-surface-2`, `--app-border`, `--app-grid` (body grid) |
| Text | `--app-text`, `--app-muted` |
| Accent | `--app-accent`, `--app-accent-hover`, `--app-accent-text`, `--app-accent-soft`, `--app-ring`, `--app-marigold` |
| Status | `--app-success/-soft`, `--app-warning/-soft`, `--app-danger/-soft`, `--app-info/-soft`, `.tone-*` classes |
| Shell | `--app-sidebar`, `--app-sidebar-text`; `.sidebar` = marigold radial glow + `--app-sidebar` gradient |
| Shape | `--app-radius` .75rem (cards, alerts); controls and buttons .6rem; badges and chips 999px |
| Shadow | `--app-shadow-sm`, `--app-shadow`, `--app-shadow-lg` |
| Type | body Segoe UI Variable; `--font-display` (h1, brand word); `--font-figures` (codes, numbers) |
| Focus | `0 0 0 0.2rem var(--app-ring)` on `.form-control:focus` and `.btn:focus-visible` |
| Dark mode | `data-bs-theme` on `<html>`, toggled by `useTheme()` (`edas.theme`) |

Shared components: `shell/Brand` (`.brand-mark` marigold + GraduationCap, `.brand-word`, `.brand-tag`),
`ui/Field` (Form.Group + Feedback/Text), `ui/Button` (loading/icon; `btn-ghost`, `btn-icon`),
`ui/Avatar`, `ui/Badge` / `StatusBadge`, react-bootstrap `Alert`, `.input-icon` (leading icon in an input).

## Mismatch list

| # | Login today | App convention | Fix |
| --- | --- | --- | --- |
| 1 | Custom `LogoMark` SVG with hardcoded hex | `Brand` mark (marigold tile + GraduationCap) | Reuse `Brand`, delete LogoMark |
| 2 | Brand panel gradient #26338f/#18215a/#0d1230, hardcoded glows and dot grid | Sidebar: `--app-sidebar` + marigold glow | Same recipe from tokens |
| 3 | Brand text colours #c9cfee, #dfe3fb, #d4d9f5, #aeb5dc, #e6e9fb | `--app-sidebar-text`, white | Tokens |
| 4 | Feature icons #f2b35a + rgba tints | `--app-marigold` | color-mix of the token |
| 5 | Preview avatars with hardcoded colours | `ui/Avatar` | Use Avatar |
| 6 | Custom `.preview-badge` | `StatusBadge` (Draft warning, Published success) | Use StatusBadge |
| 7 | Live dot #34d399 / #8ef0b8 | `--app-success` | Token |
| 8 | Preview card radius 1rem, rgba border/shadow | `--app-radius`, `--app-shadow-lg` | Tokens |
| 9 | `IconField` duplicates Field | `ui/Field` + `.input-icon` | Use Field, delete IconField |
| 10 | Inputs 3rem high, .8rem radius, surface-2 fill, 4px ring | `.form-control` default (.6rem, 0.2rem ring) | Drop overrides |
| 11 | Custom `button.signin-submit` gradient | `Button variant="primary" loading` | Use Button |
| 12 | Custom `.signin-chip` demo buttons | `Button variant="outline-secondary" size="sm"` | Use Button |
| 13 | Custom `.signin-theme` toggle | `Button variant="ghost" className="btn-icon"` (topbar) | Use Button |
| 14 | Custom `.signin-alert` | react-bootstrap `Alert variant="danger"` | Use Alert in the animated slot |
| 15 | Custom `.signin-reveal` | `Button variant="ghost" btn-icon` | Use Button |
| 16 | Card radius 1.25rem, custom shadow | `--app-radius`, `--app-shadow` | Tokens |
| 17 | `.signin` paints a flat background over the body grid | Body shows `--app-grid` | Remove the background |
| 18 | Remember-me checkbox overrides (3px ring) | Bootstrap compiles the checked colour, no global override exists | Keep a scoped override, tokens and 0.2rem ring |

## Progress

- [x] Phase 1: audit
- [x] Phase 2: brand panel, logo, preview (Brand gains `tag`/`className` + `BrandMark`; LogoMark deleted; preview uses Avatar/StatusBadge; new `--app-on-dark` token)
- [x] Phase 3: form card, inputs, buttons, alert, chips, toggle (Field gains `reserve`; IconField deleted; curl login via proxy: HTTP 200)
- [x] Phase 4: no hardcoded colours in login files; Login vs Dashboard screenshots at 1280px, light and dark; behaviour checks pass
