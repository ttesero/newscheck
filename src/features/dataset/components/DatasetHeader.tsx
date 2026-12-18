import { memo } from 'react'
import { COLUMNS, type SortKey, type SortState } from '../types'

interface DatasetHeaderProps {
  sort: SortState
  onSort: (key: SortKey) => void
}

/** Clickable column headers with the current sort direction. */
export const DatasetHeader = memo(function DatasetHeader({ sort, onSort }: DatasetHeaderProps) {
  return (
    <div className="dgrid__row dgrid__head" role="row">
      {COLUMNS.map((c) => {
        const active = sort.key === c.key
        return (
          <button
            key={c.key}
            type="button"
            role="columnheader"
            aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
            className={`dgrid__cell dgrid__sort ${c.numeric ? 'num' : ''}`}
            onClick={() => onSort(c.key)}
          >
            {c.label}
            {active && <span aria-hidden="true">{sort.direction === 'asc' ? ' ▲' : ' ▼'}</span>}
          </button>
        )
      })}
      <span className="dgrid__cell" role="columnheader">
        Verdict
      </span>
    </div>
  )
})
