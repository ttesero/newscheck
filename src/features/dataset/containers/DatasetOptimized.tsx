import { useCallback, useMemo, useState } from 'react'
import type { Verdict } from '@/features/analysis'
import { useDebounce } from '@/shared/hooks'
import { AsyncView } from '@/shared/ui'
import { DatasetDetails } from '../components/DatasetDetails'
import { DatasetSummaryCards } from '../components/DatasetSummaryCards'
import { DatasetTable } from '../components/DatasetTable'
import { DatasetToolbar } from '../components/DatasetToolbar'
import { LiveTicker } from '../components/LiveTicker'
import { useDataset } from '../hooks/useDataset'
import { downloadCsv } from '../lib/csv'
import { buildIndex, computeSummary, filterRecords, nextSort, sortRecords } from '../lib/datasetLogic'
import { DEFAULT_SORT, type SortKey, type SortState } from '../types'

/**
 * OPTIMIZED VERSION — Assignment 2, "after".
 *  - useMemo: the index is built once; filter / sort / summary run only when their inputs change
 *  - useCallback: stable handlers, so memoized children are not re-rendered
 *  - React.memo on toolbar, summary, table, rows, details
 *  - search is debounced (200 ms) before the expensive filtering
 *  - the per-second ticker has its own state (LiveTicker)
 */
export function DatasetOptimized() {
  const { records, status, error, loadedAt, reload } = useDataset()
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 200)
  const [verdict, setVerdict] = useState<Verdict | ''>('')
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const index = useMemo(() => buildIndex(records), [records])
  const filtered = useMemo(() => filterRecords(index, debouncedSearch, verdict), [index, debouncedSearch, verdict])
  const rows = useMemo(() => sortRecords(filtered, sort), [filtered, sort])
  const summary = useMemo(() => computeSummary(rows), [rows])
  const selected = selectedId ? (index.byId.get(selectedId) ?? null) : null

  const handleSort = useCallback((key: SortKey) => setSort((prev) => nextSort(prev, key)), [])
  const handleSelect = useCallback((id: string) => setSelectedId(id), [])
  const handleCloseDetails = useCallback(() => setSelectedId(null), [])
  const handleExport = useCallback(() => downloadCsv(rows), [rows])

  return (
    <AsyncView status={status} error={error} onRetry={reload} hasData={records.length > 0} loadingLabel="Loading 5,000 records…">
      <div className="dataset">
        <DatasetToolbar
          search={search}
          verdict={verdict}
          onSearchChange={setSearch}
          onVerdictChange={setVerdict}
          onExport={handleExport}
          extra={<LiveTicker since={loadedAt} />}
        />
        <DatasetSummaryCards summary={summary} />
        <div className={`dataset-layout ${selected ? 'has-details' : ''}`}>
          <DatasetTable rows={rows} sort={sort} selectedId={selectedId} onSort={handleSort} onSelect={handleSelect} />
          {selected && <DatasetDetails record={selected} onClose={handleCloseDetails} />}
        </div>
      </div>
    </AsyncView>
  )
}
