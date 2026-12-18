import { memo } from 'react'
import type { DatasetSummary } from '../lib/datasetLogic'

/** Presenter. Skips re-rendering while the summary object is the same (useMemo upstream). */
export const DatasetSummaryCards = memo(function DatasetSummaryCards({ summary }: { summary: DatasetSummary }) {
  return (
    <div className="dataset-summary">
      <div className="dataset-summary__item">
        <span>Records found</span>
        <strong>{summary.count.toLocaleString('en-US')}</strong>
      </div>
      <div className="dataset-summary__item">
        <span>Average score</span>
        <strong>{summary.averageScore}</strong>
      </div>
      <div className="dataset-summary__item">
        <span>Credible</span>
        <strong className="tone--credible">{summary.credibleShare}%</strong>
      </div>
      <div className="dataset-summary__item">
        <span>Likely fake</span>
        <strong className="tone--fake">{summary.fakeShare}%</strong>
      </div>
    </div>
  )
})
