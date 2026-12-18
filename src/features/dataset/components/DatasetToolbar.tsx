import { memo, type ReactNode } from 'react'
import { VERDICT_META, VERDICTS, type Verdict } from '@/features/analysis'
import { Button } from '@/shared/ui'

interface DatasetToolbarProps {
  search: string
  verdict: Verdict | ''
  onSearchChange: (value: string) => void
  onVerdictChange: (value: Verdict | '') => void
  onExport: () => void
  /** slot on the right, e.g. the live ticker */
  extra?: ReactNode
}

/** Presenter. React.memo: re-renders only when its own props change. */
export const DatasetToolbar = memo(function DatasetToolbar({
  search,
  verdict,
  onSearchChange,
  onVerdictChange,
  onExport,
  extra,
}: DatasetToolbarProps) {
  return (
    <div className="dataset-toolbar">
      <input
        className="input"
        type="search"
        placeholder="Search headline, source, category…"
        aria-label="Search the dataset"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <select className="input select" aria-label="Filter by verdict" value={verdict} onChange={(e) => onVerdictChange(e.target.value as Verdict | '')}>
        <option value="">All verdicts</option>
        {VERDICTS.map((v) => (
          <option key={v} value={v}>
            {VERDICT_META[v].label}
          </option>
        ))}
      </select>
      <Button variant="secondary" onClick={onExport}>
        Export CSV
      </Button>
      {extra}
    </div>
  )
})
