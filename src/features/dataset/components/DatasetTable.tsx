import { memo, useMemo } from 'react'
import { List, type RowComponentProps } from 'react-window'
import type { IndexedRecord } from '../lib/datasetLogic'
import type { SortKey, SortState } from '../types'
import { DatasetHeader } from './DatasetHeader'
import { DatasetRow } from './DatasetRow'

const ROW_HEIGHT = 44
const BODY_HEIGHT = 560

interface DatasetTableProps {
  rows: IndexedRecord[]
  sort: SortState
  selectedId: string | null
  onSort: (key: SortKey) => void
  onSelect: (id: string) => void
}

interface RowData {
  rows: IndexedRecord[]
  selectedId: string | null
  onSelect: (id: string) => void
}

/** react-window calls this only for the rows that are currently visible. */
function VirtualRow({ index, style, rows, selectedId, onSelect }: RowComponentProps<RowData>) {
  const record = rows[index]
  return <DatasetRow record={record} rowIndex={index + 1} style={style} selected={record.id === selectedId} onSelect={onSelect} />
}

/**
 * Virtualized table: instead of 5,000 rows only ~13 visible rows (+ a few
 * extra above and below) exist in the DOM. While scrolling, react-window
 * reuses them and changes their content and position.
 */
export const DatasetTable = memo(function DatasetTable({ rows, sort, selectedId, onSort, onSelect }: DatasetTableProps) {
  const rowProps = useMemo(() => ({ rows, selectedId, onSelect }), [rows, selectedId, onSelect])

  return (
    <div className="dgrid" id="dataset-grid" role="table" aria-rowcount={rows.length}>
      <DatasetHeader sort={sort} onSort={onSort} />
      {rows.length === 0 ? (
        <p className="dgrid__empty">No records match the filters.</p>
      ) : (
        <List
          className="dgrid__body"
          role="rowgroup"
          rowComponent={VirtualRow}
          rowCount={rows.length}
          rowHeight={ROW_HEIGHT}
          rowProps={rowProps}
          overscanCount={6}
          style={{ height: BODY_HEIGHT }}
        />
      )}
    </div>
  )
})
