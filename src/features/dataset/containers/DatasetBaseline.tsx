import { useEffect, useState } from 'react'
import { VERDICT_META, VERDICTS, VerdictBadge, scoreTone, type Verdict } from '@/features/analysis'
import { AsyncView, Button } from '@/shared/ui'
import { useDataset } from '../hooks/useDataset'
import { downloadCsv } from '../lib/csv'
import { COLUMNS, DEFAULT_SORT, type SortKey, type SortState } from '../types'

/**
 * BASELINE (INTENTIONALLY UNOPTIMIZED) VERSION — Assignment 2, "before".
 *
 * Typical performance problems on purpose:
 *  1. One big component: every state change (each keystroke, each second of the
 *     "loaded N s ago" ticker, each row click) re-renders EVERYTHING.
 *  2. Expensive data processing on every render: JSON.stringify of each record for
 *     search, a new date formatter per row, filter + sort of all 5,000 records.
 *  3. All 5,000 rows are rendered to the DOM at once (no virtualization).
 *  4. New inline callbacks for every row on every render.
 * The optimized version is in DatasetOptimized.tsx.
 */
export function DatasetBaseline() {
  const { records, status, error, loadedAt, reload } = useDataset()
  const [search, setSearch] = useState('')
  const [verdict, setVerdict] = useState<Verdict | ''>('')
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())

  // "live" freshness indicator — its state lives here, so the whole page re-renders every second
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  // ⚠ recomputed on EVERY render — no memoization
  const prepared = records.map((r) => ({
    ...r,
    searchText: JSON.stringify(r).toLowerCase(),
    dateLabel: new Date(r.publishedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
  }))
  const rows = prepared
    .filter((r) => r.searchText.includes(search.toLowerCase()))
    .filter((r) => !verdict || r.verdict === verdict)
    .sort((a, b) => {
      const dir = sort.direction === 'asc' ? 1 : -1
      const x = a[sort.key]
      const y = b[sort.key]
      if (x === null) return 1
      if (y === null) return -1
      if (typeof x === 'string' && typeof y === 'string') return x.localeCompare(y) * dir
      return ((x as number) - (y as number)) * dir
    })

  const count = rows.length
  const averageScore = count ? Math.round(rows.reduce((sum, r) => sum + r.overallScore, 0) / count) : 0
  const credibleShare = count ? Math.round((rows.filter((r) => r.verdict === 'credible').length / count) * 100) : 0
  const fakeShare = count ? Math.round((rows.filter((r) => r.verdict === 'fake').length / count) * 100) : 0
  const selected = rows.find((r) => r.id === selectedId) ?? null
  const secondsAgo = loadedAt ? Math.max(0, Math.round((now - new Date(loadedAt).getTime()) / 1000)) : 0

  const toggleSort = (key: SortKey) =>
    setSort(sort.key === key ? { key, direction: sort.direction === 'asc' ? 'desc' : 'asc' } : { key, direction: 'desc' })

  return (
    <AsyncView status={status} error={error} onRetry={reload} hasData={records.length > 0} loadingLabel="Loading 5,000 records…">
      <div className="dataset">
        <div className="dataset-toolbar">
          <input
            className="input"
            type="search"
            placeholder="Search headline, source, category…"
            aria-label="Search the dataset"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="input select" aria-label="Filter by verdict" value={verdict} onChange={(e) => setVerdict(e.target.value as Verdict | '')}>
            <option value="">All verdicts</option>
            {VERDICTS.map((v) => (
              <option key={v} value={v}>
                {VERDICT_META[v].label}
              </option>
            ))}
          </select>
          <Button variant="secondary" onClick={() => downloadCsv(rows)}>
            Export CSV
          </Button>
          <span className="dataset-toolbar__ticker">Data loaded {secondsAgo} s ago</span>
        </div>

        <div className="dataset-summary">
          <div className="dataset-summary__item">
            <span>Records found</span>
            <strong>{count.toLocaleString('en-US')}</strong>
          </div>
          <div className="dataset-summary__item">
            <span>Average score</span>
            <strong>{averageScore}</strong>
          </div>
          <div className="dataset-summary__item">
            <span>Credible</span>
            <strong className="tone--credible">{credibleShare}%</strong>
          </div>
          <div className="dataset-summary__item">
            <span>Likely fake</span>
            <strong className="tone--fake">{fakeShare}%</strong>
          </div>
        </div>

        <div className={`dataset-layout ${selected ? 'has-details' : ''}`}>
          <div className="dgrid" id="dataset-grid" role="table" aria-rowcount={count}>
            <div className="dgrid__row dgrid__head" role="row">
              {COLUMNS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  role="columnheader"
                  aria-sort={sort.key === c.key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                  className={`dgrid__cell dgrid__sort ${c.numeric ? 'num' : ''}`}
                  onClick={() => toggleSort(c.key)}
                >
                  {c.label}
                  {sort.key === c.key && <span aria-hidden="true">{sort.direction === 'asc' ? ' ▲' : ' ▼'}</span>}
                </button>
              ))}
              <span className="dgrid__cell" role="columnheader">
                Verdict
              </span>
            </div>
            <div className="dgrid__body" role="rowgroup">
              {rows.map((r) => (
                <div
                  key={r.id}
                  role="row"
                  className={`dgrid__row ${r.id === selectedId ? 'is-selected' : ''}`}
                  onClick={() => setSelectedId(r.id)}
                >
                  <span className="dgrid__cell dgrid__title" role="cell" title={r.title}>
                    {r.title}
                  </span>
                  <span className="dgrid__cell muted" role="cell">
                    {r.source}
                  </span>
                  <span className="dgrid__cell muted" role="cell">
                    {r.dateLabel}
                  </span>
                  {[r.textScore, r.imageScore, r.videoScore, r.overallScore].map((score, i) => (
                    <span key={i} className={`dgrid__cell num ${score === null ? 'muted' : `tone--${scoreTone(score)}`}`} role="cell">
                      {score ?? '—'}
                    </span>
                  ))}
                  <span className="dgrid__cell" role="cell">
                    <VerdictBadge verdict={r.verdict} />
                  </span>
                </div>
              ))}
              {rows.length === 0 && <p className="dgrid__empty">No records match the filters.</p>}
            </div>
          </div>

          {selected && (
            <aside className="dataset-details" aria-label="Record details">
              <div className="dataset-details__head">
                <VerdictBadge verdict={selected.verdict} />
                <button type="button" className="toast__close" aria-label="Close details" onClick={() => setSelectedId(null)}>
                  ×
                </button>
              </div>
              <h3 className="dataset-details__title">{selected.title}</h3>
              <dl className="dataset-details__meta">
                <dt>Source</dt>
                <dd>{selected.source}</dd>
                <dt>Published</dt>
                <dd>{selected.dateLabel}</dd>
                <dt>Category</dt>
                <dd>{selected.category}</dd>
                <dt>Language</dt>
                <dd>{selected.language.toUpperCase()}</dd>
                <dt>Record id</dt>
                <dd>{selected.id}</dd>
              </dl>
              {(
                [
                  ['Text', selected.textScore],
                  ['Image', selected.imageScore],
                  ['Video', selected.videoScore],
                  ['Overall', selected.overallScore],
                ] as const
              ).map(([label, score]) => (
                <div key={label} className="dataset-details__score">
                  <div className="modality__head">
                    <span>{label}</span>
                    <span className={score === null ? 'muted' : `tone--${scoreTone(score)}`}>{score ?? 'no data'}</span>
                  </div>
                  <div className="bar">
                    {score !== null && <div className={`bar__fill tone-bg--${scoreTone(score)}`} style={{ width: `${score}%` }} />}
                  </div>
                </div>
              ))}
            </aside>
          )}
        </div>
      </div>
    </AsyncView>
  )
}
