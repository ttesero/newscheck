import { VERDICT_META, VERDICTS, type Verdict } from '@/features/analysis'

interface HistoryFiltersProps {
  search: string
  verdict: Verdict | ''
  onSearchChange: (value: string) => void
  onVerdictChange: (value: Verdict | '') => void
}

export function HistoryFilters({ search, verdict, onSearchChange, onVerdictChange }: HistoryFiltersProps) {
  return (
    <div className="filters" role="search">
      <label className="sr-only" htmlFor="history-search">
        Search by headline
      </label>
      <input
        id="history-search"
        className="input"
        type="search"
        placeholder="Search by headline…"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <label className="sr-only" htmlFor="history-verdict">
        Filter by verdict
      </label>
      <select
        id="history-verdict"
        className="input select"
        value={verdict}
        onChange={(e) => onVerdictChange(e.target.value as Verdict | '')}
      >
        <option value="">All verdicts</option>
        {VERDICTS.map((v) => (
          <option key={v} value={v}>
            {VERDICT_META[v].label}
          </option>
        ))}
      </select>
    </div>
  )
}
