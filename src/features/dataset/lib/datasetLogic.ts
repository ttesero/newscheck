import type { Verdict } from '@/features/analysis'
import type { DatasetRecord, SortKey, SortState } from '../types'

/**
 * Pure, framework-free data processing for the OPTIMIZED version.
 * Everything that can be prepared once is prepared once (buildIndex);
 * the rest is cheap enough to run inside useMemo when inputs change.
 */

export interface IndexedRecord extends DatasetRecord {
  /** lower-cased text used for search, built once */
  searchText: string
  /** formatted date, built once with a shared formatter */
  dateLabel: string
  /** numeric timestamp for fast date sorting */
  time: number
}

export interface DatasetIndex {
  rows: IndexedRecord[]
  byId: Map<string, IndexedRecord>
}

export interface DatasetSummary {
  count: number
  averageScore: number
  credibleShare: number
  fakeShare: number
}

// created ONCE and reused, instead of a new formatter for every row
const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
const collator = new Intl.Collator('en', { sensitivity: 'base' })

export function buildIndex(records: DatasetRecord[]): DatasetIndex {
  const rows = records.map((r) => ({
    ...r,
    searchText: `${r.title} ${r.source} ${r.category}`.toLowerCase(),
    dateLabel: dateFormatter.format(new Date(r.publishedAt)),
    time: Date.parse(r.publishedAt),
  }))
  return { rows, byId: new Map(rows.map((r) => [r.id, r])) }
}

export function filterRecords(index: DatasetIndex, search: string, verdict: Verdict | ''): IndexedRecord[] {
  const query = search.trim().toLowerCase()
  if (!query && !verdict) return index.rows
  return index.rows.filter((r) => (!verdict || r.verdict === verdict) && (!query || r.searchText.includes(query)))
}

const valueOf = (r: IndexedRecord, key: SortKey) => (key === 'publishedAt' ? r.time : r[key])

export function sortRecords(rows: IndexedRecord[], sort: SortState): IndexedRecord[] {
  const dir = sort.direction === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => {
    const x = valueOf(a, sort.key)
    const y = valueOf(b, sort.key)
    if (x === null) return 1
    if (y === null) return -1
    if (typeof x === 'string' && typeof y === 'string') return collator.compare(x, y) * dir
    return ((x as number) - (y as number)) * dir
  })
}

/** One pass over the rows instead of several filter() calls. */
export function computeSummary(rows: IndexedRecord[]): DatasetSummary {
  let total = 0
  let credible = 0
  let fake = 0
  for (const r of rows) {
    total += r.overallScore
    if (r.verdict === 'credible') credible++
    else if (r.verdict === 'fake') fake++
  }
  const count = rows.length
  return {
    count,
    averageScore: count ? Math.round(total / count) : 0,
    credibleShare: count ? Math.round((credible / count) * 100) : 0,
    fakeShare: count ? Math.round((fake / count) * 100) : 0,
  }
}

export function nextSort(prev: SortState, key: SortKey): SortState {
  return prev.key === key ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' } : { key, direction: 'desc' }
}
