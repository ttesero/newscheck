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
│   │   ├── router.tsx            route tree with protected and role-based routes
│   │   └── hooks.ts              typed useAppDispatch / useAppSelector / createAppAsyncThunk
│   ├── pages/
│   │   └── index.tsx             thin route components (one per URL)
│   ├── layouts/
│   │   ├── AppLayout.tsx         sidebar (filtered by role), topbar, toasts
│   │   └── AuthLayout.tsx        login screen layout
│   ├── features/                 ── FEATURE MODULES
│   │   ├── auth/
│   │   │   ├── api/authApi.ts            login, me, updateProfile
│   │   │   ├── model/authSlice.ts        state, thunks, selectors
│   │   │   ├── hooks/useAuth.ts          facade hook for components
│   │   │   ├── components/               LoginForm, ProfileForm (presenters)
│   │   │   ├── containers/               LoginContainer, ProfileContainer
│   │   │   ├── routing/ProtectedRoute.tsx  auth + role guards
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
│   │   └── settings/
│   │       ├── model/settingsSlice.ts    theme, threshold, toggles (loaded from localStorage)
│   │       ├── components/SettingsForm.tsx
│   │       ├── containers/               SettingsContainer, ThemeSync
│   │       └── index.ts
│   ├── shared/                   ── REUSABLE, NO BUSINESS LOGIC
│   │   ├── ui/                   Button, Card, FormField, AsyncView, Spinner, ErrorState, EmptyState, PageHeader
│   │   ├── hooks/                useDebounce, useDocumentTitle, useClickOutside
│   │   ├── lib/                  async status type, error helper, formatters
│   │   └── styles/               tokens.css (design tokens, light/dark), global.css
│   ├── core/                     ── DATA ACCESS
│   │   ├── api/httpClient.ts     fetch wrapper, auth header, ApiError, token storage
│   │   └── config.ts             API URL, mocks flag, storage keys
│   └── mocks/                    ── MOCK BACKEND (MSW)
│       ├── browser.ts            setupWorker
│       ├── handlers.ts           REST endpoints
│       ├── db.ts                 in-memory users and 42 seeded analyses
│       └── scoring.ts            heuristic multimodal scoring (imitates the ML model)
├── index.html
├── package.json
├── tsconfig*.json
└── vite.config.ts                "@/" path alias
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
