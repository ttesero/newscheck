# Assignment 3 — Reactive data, advanced routing and RBAC

![Routing architecture](routing.png)

## 1. Roles and permissions

Three roles: **Administrator**, **Manager**, **User**. Permissions are defined once in
`src/features/auth/lib/permissions.ts`; routes, the sidebar, buttons and the mock API all call `can(role, permission)`.

| Permission | Meaning | Admin | Manager | User |
|---|---|:-:|:-:|:-:|
| `analyses:create` | Submit news for analysis | ✓ | ✓ | ✓ |
| `analyses:read-own` | See own analysis history | ✓ | ✓ | ✓ |
| `analyses:read-all` | See analyses of all users | ✓ | ✓ | — |
| `dashboard:view` | Dashboard with statistics | ✓ | ✓ | — |
| `dataset:view` | 5,000-record dataset | ✓ | ✓ | — |
| `users:manage` | Admin module: change roles, block accounts | ✓ | — | — |
| `settings:developer` | Simulate API failures | ✓ | — | — |

The same table is rendered live at **/admin/roles** (`PermissionMatrix`), so documentation cannot drift from the code.

Demo accounts: `admin@newscheck.kz / admin123`, `manager@newscheck.kz / manager123`, `user@newscheck.kz / user123`.
Blocked account for testing: `timur@newscheck.kz / demo123` (sign-in returns 403).

### Two lines of defence
1. **Client:** `ProtectedRoute permission="…"` redirects guests to `/login` (remembering `state.from`) and other roles to `/forbidden`; the menu hides links the role cannot open.
2. **Server (MSW):** every endpoint calls `authorize(request, permission)` → `401` without a valid token, `403` without the permission. A blocked account's token stops working immediately. An admin cannot demote or block themselves (`400`).

## 2. Routes

| Path | Guard | Notes |
|---|---|---|
| `/login` | guests only | |
| `/dashboard` | `dashboard:view` | lazy, Recharts only in this chunk |
| `/dataset?version=` | `dataset:view` | A2 page |
| `/analyze`, `/profile`, `/settings` | signed in | |
| `/history?q=&verdict=` | signed in | filters in the query string |
| `/analyses/:id` | signed in | dynamic param; "Back" returns to `state.from` |
| `/admin` → `/admin/users` | `users:manage` | `AdminLayout` with tabs |
| `/admin/users?q=&role=&status=` | `users:manage` | list, filters in the query string |
| `/admin/users/:userId` | `users:manage` | `UserDetailsLayout`, tabs: index (overview), `activity`, `access` |
| `/admin/roles` | `users:manage` | permission matrix |
| `/forbidden`, `*` | — | 403 / 404 |

All pages are lazy-loaded (`React.lazy` + `Suspense`). A root `errorElement` (`RouteErrorPage`) catches render errors and failed chunk downloads.
Breadcrumbs are built from `handle.crumb` of the matched routes (`useMatches`).

## 3. Asynchronous data (Redux Toolkit)

`src/features/users/model/usersSlice.ts`

| Thunk | When | Protection |
|---|---|---|
| `fetchUsers(query)` | filters in the URL change | `requestId`: only the latest response is applied; the previous request is aborted |
| `fetchUserById(id)` | `:userId` in the URL changes | `condition`: skipped if cached; answers for another id are ignored |
| `fetchUserActivity(id)` | Activity tab opens | aborted on leave; answers for another id are ignored |
| `updateUser({ id, changes })` | Save on Access tab | `condition`: no double submit |

Each request stores `status: idle | loading | succeeded | failed` and `error`; `AsyncView` renders spinner / error with retry / content.
Search inputs are debounced (300 ms users, 400 ms history) so typing does not send a request per keystroke.

## 4. Navigation state
- Filters live in the URL → bookmarkable, shareable, survive reload.
- `navMemory` + `useRememberSearch()` restore the last filters when you come back through the menu or a breadcrumb.
- Links pass `state.from`, so "Back" returns to the exact filtered view.
- `ScrollRestoration` restores the scroll position on back/forward.

## 5. Tests (`npm test`, Vitest + Testing Library + msw/node)

| File | What it checks |
|---|---|
| `src/features/auth/lib/permissions.test.ts` | the full role × permission matrix (23 cases) |
| `src/app/routes.test.tsx` | unauthorized access: guest → `/login`, user/manager → `/forbidden`; allowed roles get in; deep links, `:userId` 404, query-string filters, menu per role |
| `src/mocks/handlers.test.ts` | the API refuses without token (401) or permission (403), blocked accounts, self-demotion (400), users see only own analyses |
| `src/features/users/model/usersSlice.test.ts` | race conditions: late old responses and aborted requests are ignored |

Result: **58 tests passed**.

## Screenshots

| | |
|---|---|
| ![Users](a3/admin-users.png) | ![Activity](a3/user-activity.png) |
| ![Access](a3/user-access.png) | ![Roles](a3/roles-matrix.png) |
