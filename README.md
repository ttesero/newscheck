# NewsCheck — Multimodal News Credibility Assessment

A modular frontend for assessing the credibility of news content by **text, image and video**.
It is the user-facing prototype for the master's thesis *“Development of Multimodal Analysis Methods
for Assessing the Credibility of News Content”* (Astana IT University) and is built as
**Assignment 1 — Modular Frontend Application Architecture** for the *Advanced Frontend* course
and extended in the following assignments (A2 performance, A3 routing and RBAC).

![Architecture](docs/architecture.png)

## Features

| Module | What it does |
|---|---|
| **Auth & profile** | Sign in, session restore, profile editing, three roles (admin, manager, user) |
| **Analysis** ★ | Submit a news item (text + optional image/video URL) and get a credibility score per modality and an overall verdict |
| **Dataset** (A2) | 5,000 news records: search, verdict filter, sorting, details panel, summary, CSV export. Switch between the slow baseline and the optimized version (admin & manager only) |
| **Dashboard** | Statistics and charts: verdict distribution, average score by modality, 14-day trend (admin & manager only) |
| **History** | All analyses with debounced search and verdict filter stored in the URL |
| **Notifications** | Bell with unread counter + toasts, triggered by events in other modules |
| **Admin** (A3) | Users list with filters in the URL, user page with nested tabs (overview, activity, access), role change and account blocking, live roles & permissions matrix (admin only) |
| **Settings** | Light/dark theme, low-credibility alert threshold, notification toggle, simulated API failures (admin) |

## Tech stack

- **React 19 + TypeScript**, built with **Vite**
- **Redux Toolkit**: slices, `createAsyncThunk`, entity adapter, listener middleware
- **React Router 7**: nested routes and layouts, permission-based route guards, URL params, query-string filters, breadcrumbs, lazy routes
- **Mock Service Worker (MSW)** as a mock REST API (the same handlers are used in the tests)
- **Vitest + Testing Library** for tests
- **Recharts** for data visualization
- Plain CSS with **design tokens** (CSS custom properties) for light/dark themes

## Getting started

Requirements: **Node.js 20+** and npm.

```bash
git clone https://github.com/ttesero/newscheck.git
cd newscheck
npm install
npm run dev
```

Open http://localhost:5173 and sign in with a demo account (or click a chip on the login page):

| Role | Email | Password | Access |
|---|---|---|---|
| Administrator | admin@newscheck.kz | admin123 | everything + admin module + developer settings |
| Manager | manager@newscheck.kz | manager123 | dashboard, dataset, analysis, history (all users) |
| User | user@newscheck.kz | user123 | analysis and own history only |

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint the code with oxlint |
| `npm test` | Run the tests (Vitest) |
| `npm run build:analyze` | Production build + `dist/stats.html` bundle treemap |
| `npm run build:profile` | Production build that keeps React Profiler timings |

### Environment variables (optional)

| Variable | Default | Meaning |
|---|---|---|
| `VITE_API_URL` | `/api` | Base URL of the REST API |
| `VITE_USE_MOCKS` | `true` | Start MSW. Set to `false` to call a real backend |

## Architecture

The app is organized **by feature**, not by file type. Dependencies only point downward:

```
app  →  pages / layouts  →  features  →  shared, core
```

- **app/**: composition root. Creates the store, the router and the **listener middleware** that connects features.
- **pages/**: thin route components that only compose feature containers.
- **features/**: independent modules. Each has the same inner structure and a public `index.ts`:
  - `containers/`: connect to state and side effects (**Container**)
  - `components/`: pure UI, props in, events out (**Presenter**)
  - `hooks/`: custom hooks that hide Redux from components
  - `model/`: slice, thunks and selectors (business logic and state)
  - `api/`: HTTP calls only (data access)
- **shared/**: reusable UI kit, hooks, helpers and design tokens with no business logic.
- **core/**: the HTTP client (the only place that calls `fetch`) and configuration.
- **mocks/**: MSW handlers, in-memory database and a scoring engine that imitates the ML model.

### Cross-feature communication

Features never import each other's slices to react to events. Instead, `app/listeners.ts` subscribes to actions:

- `analysis/submit/fulfilled` → adds a notification, a low-credibility warning (based on the settings threshold) and refreshes dashboard stats
- `analysis/submit/rejected` → error notification
- any `settings/*` action → settings are saved to localStorage

Example: analyze a news item on the **Analyze** page → the bell counter increases, a toast appears, and the **Dashboard** numbers update. None of these modules knows about the others.

### Async state

Every request stores `status: 'idle' | 'loading' | 'succeeded' | 'failed'` and `error`. The shared `<AsyncView>` renders a spinner, an error with a *Try again* button, or the content. The list request remembers its `requestId`, so only the latest response may update the state. This prevents race conditions when filters change quickly; outdated requests are also aborted.

To test error states, sign in as **admin** → Settings → *Simulate API failures*.

## Project structure

See [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md).

## Mock API

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Sign in, returns user and token |
| GET | `/api/auth/me` | Current user by token |
| PATCH | `/api/auth/profile` | Update name or organization |
| GET | `/api/analyses?verdict=&search=` | List (users see only their own) |
| GET | `/api/analyses/:id` | One analysis |
| POST | `/api/analyses` | Run a new analysis (≈1.8 s delay) |
| GET | `/api/stats` | Dashboard statistics (admin and manager) |
| GET | `/api/dataset` | 5,000 records (admin and manager) |
| GET | `/api/users?search=&role=&status=` | Users list (admin) |
| GET | `/api/users/:id` | One user (admin) |
| GET | `/api/users/:id/analyses` | Analyses of a user (admin) |
| PATCH | `/api/users/:id` | Change role or status (admin, not yourself) |

## Assignment 2 — Performance

The Dataset page exists in two versions that can be switched live: an **intentionally slow** baseline and an optimized version
with `React.memo`, `useMemo`, `useCallback`, list virtualization (`react-window`) and lazy loading (`React.lazy` + `Suspense`).

| Metric | Baseline | Optimized | Improvement |
|---|---:|---:|---:|
| DOM nodes in the table | 50,011 | 202 | −99.6 % |
| Rendering while typing a query, ms | 3564 | 6.5 | −99.8 % |
| Sort click delay, ms | 1224 | 24 | −98 % |
| Main JS chunk, kB | 878.6 | 375.6 | −57 % |

Full results, method and screenshots: [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

## Assignment 3 — Routing and RBAC

- **3 roles** (Administrator, Manager, User) and **7 permissions** in one table (`features/auth/lib/permissions.ts`), checked by routes, menu and API
- **Admin module**: `/admin/users?q=&role=&status=` → `/admin/users/:userId` with nested tabs → `/admin/roles`
- **Async data** with `createAsyncThunk`: race protection (`requestId`, abort, `condition`), loading / success / error states tied to URL params
- **Navigation state**: filters in the URL, remembered filters for menu and breadcrumbs, `state.from` for "Back", `ScrollRestoration`
- **58 tests** for permissions, protected routes, API access and race conditions

Details, routing diagram and permission specification: [docs/ROUTING_AND_RBAC.md](docs/ROUTING_AND_RBAC.md).

## Roadmap (next assignments)

- ~~**A2**: performance profiling of a 2,000+ row dataset table, memoization, virtualization, lazy loading~~ ✅ done, see above
- ~~**A3**: advanced routing and RBAC, query-string filters, lazy routes~~ ✅ done, see above
- **A4**: multi-step “submit news” form with Zod and async validation
- **A5**: unit, integration (MSW) and Playwright E2E tests, 80% branch coverage
- **A6**: design system, CI/CD with GitHub Actions, Next.js SSR

---

Author: **Ayaulym Aslan**, CSE-2602M, Astana IT University, 2026
