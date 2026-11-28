# EDAS Front End

React 18 + Vite + React-Bootstrap. Talks to the ASP.NET Core API in `../Backend`.

## UI
- Design tokens (colours, radius, shadows) live as CSS variables in `src/index.css` on top of Bootstrap 5.3; light/dark theme via the top-bar toggle (remembered, follows the OS on first visit).
- Reusable components are in `src/components/ui` (Button, Badge, Avatar, Panel, PageHeader, DataTable, Pagination, SearchInput, Drawer, ConfirmDialog, Field, Skeleton, EmptyState, ErrorState, Async, StatCard, toasts).
- Icons: `lucide-react`; charts: `recharts`. Press `/` on a table page to focus its search box.
- The login page is interactive (pointer-following spotlight and tilt, live greeting, seat tooltips); demo-account shortcuts were removed, and "forgot password" is planned for later.

```bash
npm install
npm run dev        # http://localhost:5173 (forwards /api and /hubs to http://localhost:5080)
```

The back end must be running (`dotnet run --project Edas.Api --launch-profile http` inside `Backend`).

## Checks
```bash
npm run lint
npm run build
npx playwright test   # end-to-end tests in Microsoft Edge; API and dev server must be running
```
