# Project structure

```
newscheck/
├── docs/                         architecture diagram and documentation
├── public/
│   └── mockServiceWorker.js      MSW service worker (generated)
├── src/
│   ├── main.tsx                  entry point: starts MSW, renders <App/>
│   ├── app/                      ── APP LAYER (composition root)
│   │   ├── App.tsx               Redux Provider, ThemeSync, session bootstrap, RouterProvider
│   │   ├── store.ts              configureStore, root reducer (resets data on logout)
│   │   ├── listeners.ts          listener middleware: cross-feature events
│   │   ├── router.tsx            route tree: nested layouts, permission guards, breadcrumbs (A3)
│   │   ├── routes.test.tsx       unauthorized access scenarios (A3)
│   │   └── hooks.ts              typed useAppDispatch / useAppSelector / createAppAsyncThunk
│   ├── pages/
│   │   ├── index.tsx             HomeRedirect, 403, 404, RouteErrorPage (eager)
│   │   ├── lazy.ts               React.lazy declarations of every page
│   │   ├── *Page.tsx             thin route components (one per URL)
│   │   └── admin/                admin pages: users list, user page + tabs, roles (A3)
│   ├── layouts/
│   │   ├── AppLayout.tsx         sidebar (filtered by permission), breadcrumbs, toasts, ScrollRestoration
│   │   ├── AdminLayout.tsx       admin header + tabs (A3)
│   │   ├── Breadcrumbs.tsx       built from route handle.crumb (A3)
│   │   └── AuthLayout.tsx        login screen layout
│   ├── features/                 ── FEATURE MODULES
│   │   ├── auth/
│   │   │   ├── api/authApi.ts            login, me, updateProfile
│   │   │   ├── model/authSlice.ts        state, thunks, selectors
│   │   │   ├── hooks/useAuth.ts          facade hook for components
│   │   │   ├── components/               LoginForm, ProfileForm (presenters)
│   │   │   ├── containers/               LoginContainer, ProfileContainer
│   │   │   ├── lib/permissions.ts        role → permission table, can() (A3)
│   │   │   ├── components/PermissionMatrix.tsx  live permission table (A3)
│   │   │   ├── routing/ProtectedRoute.tsx  auth + permission guards
│   │   │   ├── types.ts
│   │   │   └── index.ts                  public API
│   │   ├── analysis/             ★ core thesis feature
│   │   │   ├── api/analysisApi.ts        create, list, getById
│   │   │   ├── model/analysisSlice.ts    entity adapter, 3 async thunks, race protection
│   │   │   ├── hooks/useAnalyses.ts      useAnalysisSubmit, useAnalysesList, useAnalysis
│   │   │   ├── lib/verdict.ts            verdict labels, thresholds (pure functions)
│   │   │   ├── lib/validation.ts         form validation rules (pure functions)
│   │   │   ├── components/               AnalysisForm, AnalysisResult, ScoreGauge, VerdictBadge
│   │   │   ├── containers/               AnalyzeContainer, AnalysisDetailsContainer
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   ├── dashboard/
│   │   │   ├── api/statsApi.ts
│   │   │   ├── model/dashboardSlice.ts   stats + background refresh state
│   │   │   ├── hooks/useDashboardStats.ts
│   │   │   ├── components/               DashboardView, StatCard, Charts (Recharts)
│   │   │   ├── containers/DashboardContainer.tsx
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   ├── history/
│   │   │   ├── components/               HistoryTable, HistoryFilters
│   │   │   ├── containers/HistoryContainer.tsx  URL filters + debounced search
│   │   │   └── index.ts
│   │   ├── notifications/
│   │   │   ├── model/notificationsSlice.ts  entity adapter + toast queue
│   │   │   ├── components/NotificationList.tsx
│   │   │   ├── containers/               NotificationBell, ToastStack
│   │   │   └── index.ts
│   │   ├── users/                admin module (A3)
│   │   │   ├── api/usersApi.ts           list, getById, update, activity
│   │   │   ├── model/usersSlice.ts       entity adapter, 4 async thunks, race protection
│   │   │   ├── hooks/                    useUsersList, useManagedUser, useUserActivity, useUpdateUser, useSelectedUser
│   │   │   ├── components/               UsersTable, UsersFilters, UserHeader (tabs), UserAccessForm…
│   │   │   ├── containers/               UsersListContainer, UserDetailsLayout, UserTabs
│   │   │   └── index.ts
│   │   └── settings/
│   │       ├── model/settingsSlice.ts    theme, threshold, toggles (loaded from localStorage)
│   │       ├── components/SettingsForm.tsx
│   │       ├── containers/               SettingsContainer, ThemeSync
│   │       └── index.ts
│   ├── shared/                   ── REUSABLE, NO BUSINESS LOGIC
│   │   ├── ui/                   Button, Card, FormField, AsyncView, Spinner, ErrorState, EmptyState, PageHeader
│   │   ├── hooks/                useDebounce, useDocumentTitle, useClickOutside, useRememberSearch
│   │   ├── lib/                  async status type, error helper, formatters, navMemory
│   │   └── styles/               tokens.css (design tokens, light/dark), global.css
│   ├── core/                     ── DATA ACCESS
│   │   ├── api/httpClient.ts     fetch wrapper, auth header, ApiError, token storage
│   │   └── config.ts             API URL, mocks flag, storage keys
│   ├── test/                     test setup: msw/node server, renderApp helper (A3)
│   └── mocks/                    ── MOCK BACKEND (MSW)
│       ├── browser.ts            setupWorker
│       ├── handlers.ts           REST endpoints
│       ├── handlers.test.ts      API access control tests (A3)
│       ├── db.ts                 in-memory users (12) and 42 seeded analyses
│       └── scoring.ts            heuristic multimodal scoring (imitates the ML model)
├── index.html
├── package.json
├── tsconfig*.json
├── vite.config.ts                "@/" path alias
└── vitest.config.ts              test config (jsdom, msw/node)
```

## Dependency rules

1. `app` may import anything. Nothing imports `app` except the typed hooks and types (`app/hooks.ts`, `RootState`).
2. `pages` and `layouts` import feature **public APIs** (`@/features/x`) and `shared`.
3. A feature may import another feature **only through its `index.ts`**, and there are no cycles:
   - `history → analysis` (list hook, badge, types)
   - `dashboard → analysis` (labels and types for charts)
   - `analysis → settings` (alert threshold selector)
   - `settings → auth` (`useAuth` to show admin-only options)
   - `auth`, `notifications`: no feature dependencies
4. `shared` and `core` never import features.
5. Only `core/api/httpClient.ts` calls `fetch`; only `features/*/api` call the HTTP client.

## Layer responsibilities

| Layer | Responsibility | Example |
|---|---|---|
| Presenter (`components/`) | Render UI from props, emit events | `AnalysisResult` receives an `Analysis` and renders it |
| Container (`containers/`) | Read state, dispatch actions, choose which presenter to render | `AnalyzeContainer` |
| Hook (`hooks/`) | Hide Redux details, start loading on mount, abort on unmount | `useAnalysesList` |
| Model (`model/`) | State shape, reducers, async thunks, selectors | `analysisSlice` |
| API (`api/`) | Map functions to HTTP endpoints | `analysisApi.create` |
| Core | Transport: URL, headers, errors | `httpClient` |
