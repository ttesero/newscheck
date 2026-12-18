# Assignment 2 — Performance profiling and optimization

The **Dataset** page (`/dataset`, admin and analyst) shows **5,000 news records** with per-modality credibility scores:
search, verdict filter, sorting by any column, a details panel, summary cards and CSV export.
It exists in two implementations that can be switched live in the page header:

| Version | Code |
|---|---|
| **Baseline (slow)** — intentionally unoptimized | `src/features/dataset/containers/DatasetBaseline.tsx` |
| **Optimized** | `src/features/dataset/containers/DatasetOptimized.tsx` + `components/` |

## Problems found in the baseline

| Problem | Where | Effect |
|---|---|---|
| One big component holds all state, including a 1-second ticker | `DatasetBaseline` | the whole 5,000-row table re-renders **every second** |
| Expensive processing on every render: `JSON.stringify` per row for search, a new date formatter per row, filter + sort of all rows | `DatasetBaseline` | ~1 s of work per keystroke |
| All 5,000 rows in the DOM (50,011 nodes) | table body | slow layout and paint on sort / select |
| New inline callbacks for every row | row `onClick` | memoization impossible |
| All pages in one 879 kB JS bundle, incl. the charts library | `router.tsx`, `pages/index.tsx` | slower first load |

## Optimizations

| Technique | Where |
|---|---|
| `React.memo` | `DatasetToolbar`, `DatasetSummaryCards`, `DatasetHeader`, `DatasetRow`, `DatasetTable`, `DatasetDetails`, `LiveTicker` |
| `useMemo` | search index built once (`buildIndex`), filter, sort, summary — `DatasetOptimized` |
| `useCallback` | `handleSort`, `handleSelect`, `handleCloseDetails`, `handleExport` |
| State colocation | per-second ticker moved into `LiveTicker` |
| Debounced search (200 ms) | `useDebounce` before filtering |
| Virtualization | `react-window` `List` in `DatasetTable` — only visible rows exist in the DOM |
| Route-level lazy loading | `src/pages/lazy.ts` (`React.lazy`) + `Suspense` in `router.tsx` |
| Component-level lazy loading | `DatasetView` loads baseline / optimized as separate chunks |
| Tree-shaking of feature re-exports | `"sideEffects": ["*.css"]` in `package.json` |

## Results (median of 3 runs, Chromium, React profiling build)

| Metric | Baseline | + memo | + virtualization | Improvement |
|---|---:|---:|---:|---:|
| Time until the table is visible, ms | 3788 | 2386 | 1742 | **−54 %** |
| React render time on load, ms | 1121 | 178 | 19 | **−98 %** |
| Blocking time on load (TBT), ms | 1053 | 155 | 0 | **−100 %** |
| DOM nodes in the table | 50,011 | 50,011 | 202 | **−99.6 %** |
| JS heap, MB | 51.1 | 36.2 | 12.7 | **−75 %** |
| Rendering while idle, ms per 5 s | 1631 | 0.8 | 1.1 | **−99.9 %** |
| Rendering while typing "health", ms | 3564 | 34 | 6.5 | **−99.8 %** |
| Worst input delay while typing, ms | 584 | 32 | ≤16 | **−97 %** |
| Sort click delay (event duration), ms | 1224 | 1288 | 24 | **−98 %** |
| Row select delay (event duration), ms | 800 | 416 | 24 | **−97 %** |

![Rendering metrics](performance/chart-render.png)

### Loading (production build, `/login`, Lighthouse mobile, median of 3)

| Metric | Before lazy loading | After | Improvement |
|---|---:|---:|---:|
| Main JS chunk, kB (gzip) | 878.6 (258.9) | 375.6 (120.8) | **−57 % (−53 %)** |
| JS downloaded for the login page, KiB | 409 | 275 | **−33 %** |
| Unused JS on the login page, KiB | 259 | 124 | **−52 %** |
| Lighthouse performance score | 87 | 91 | **+4** |
| Largest Contentful Paint, ms | 3663 | 3283 | **−10 %** |
| Time to Interactive, ms | 3683 | 3333 | **−10 %** |
| Total Blocking Time, ms | 180 | 135 | **−25 %** |

![Loading metrics](performance/chart-loading.png)

Screenshots: `docs/performance/` (app with the live performance panel, Lighthouse reports, bundle treemaps).

## How to reproduce

```bash
npm run dev                # open /dataset, switch "Baseline (slow)" / "Optimized", watch the grey performance panel
npm run build:profile      # production build that keeps React <Profiler> timings
npm run build:analyze      # production build + dist/stats.html bundle treemap
```

Note: `browser-*.js` (~420 kB) is the Mock Service Worker that replaces the backend in this prototype; it is the same in both versions and will disappear with a real API.
