import { memo, type CSSProperties } from 'react'
import { VerdictBadge, scoreTone } from '@/features/analysis'
import type { IndexedRecord } from '../lib/datasetLogic'

interface DatasetRowProps {
  record: IndexedRecord
  selected: boolean
  /** stable function from useCallback — otherwise memo would not help */
  onSelect: (id: string) => void
  style?: CSSProperties
  rowIndex?: number
}

const ScoreCell = ({ score }: { score: number | null }) => (
  <span className={`dgrid__cell num ${score === null ? 'muted' : `tone--${scoreTone(score)}`}`} role="cell">
    {score ?? '—'}
  </span>
)

/**
 * One table row. React.memo + stable props => when you select a row,
 * only the old and the new selected rows re-render, not all of them.
 */
export const DatasetRow = memo(function DatasetRow({ record, selected, onSelect, style, rowIndex }: DatasetRowProps) {
  return (
    <div
      role="row"
      aria-rowindex={rowIndex}
      aria-selected={selected}
      style={style}
      className={`dgrid__row ${selected ? 'is-selected' : ''}`}
      onClick={() => onSelect(record.id)}
    >
      <span className="dgrid__cell dgrid__title" role="cell" title={record.title}>
        {record.title}
      </span>
      <span className="dgrid__cell muted" role="cell">
        {record.source}
      </span>
      <span className="dgrid__cell muted" role="cell">
        {record.dateLabel}
      </span>
      <ScoreCell score={record.textScore} />
      <ScoreCell score={record.imageScore} />
      <ScoreCell score={record.videoScore} />
      <ScoreCell score={record.overallScore} />
      <span className="dgrid__cell" role="cell">
        <VerdictBadge verdict={record.verdict} />
      </span>
    </div>
  )
})
