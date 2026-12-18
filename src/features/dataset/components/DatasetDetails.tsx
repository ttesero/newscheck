import { memo } from 'react'
import { VerdictBadge, scoreTone } from '@/features/analysis'
import type { IndexedRecord } from '../lib/datasetLogic'

interface DatasetDetailsProps {
  record: IndexedRecord
  onClose: () => void
}

/** Side panel with the full information about one record. */
export const DatasetDetails = memo(function DatasetDetails({ record, onClose }: DatasetDetailsProps) {
  const scores = [
    ['Text', record.textScore],
    ['Image', record.imageScore],
    ['Video', record.videoScore],
    ['Overall', record.overallScore],
  ] as const

  return (
    <aside className="dataset-details" aria-label="Record details">
      <div className="dataset-details__head">
        <VerdictBadge verdict={record.verdict} />
        <button type="button" className="toast__close" aria-label="Close details" onClick={onClose}>
          ×
        </button>
      </div>
      <h3 className="dataset-details__title">{record.title}</h3>
      <dl className="dataset-details__meta">
        <dt>Source</dt>
        <dd>{record.source}</dd>
        <dt>Published</dt>
        <dd>{record.dateLabel}</dd>
        <dt>Category</dt>
        <dd>{record.category}</dd>
        <dt>Language</dt>
        <dd>{record.language.toUpperCase()}</dd>
        <dt>Record id</dt>
        <dd>{record.id}</dd>
      </dl>
      {scores.map(([label, score]) => (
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
  )
})
