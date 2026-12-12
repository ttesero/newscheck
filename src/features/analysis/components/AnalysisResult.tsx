import { formatDateTime } from '@/shared/lib/format'
import { MODALITY_LABELS, VERDICT_META, isBelowThreshold, scoreTone } from '../lib/verdict'
import type { Analysis } from '../types'
import { ScoreGauge } from './ScoreGauge'
import { VerdictBadge } from './VerdictBadge'

interface AnalysisResultProps {
  analysis: Analysis
  alertThreshold: number
}

/** Presenter: shows the overall verdict and a breakdown per modality. */
export function AnalysisResult({ analysis, alertThreshold }: AnalysisResultProps) {
  const lowCredibility = isBelowThreshold(analysis.overallScore, alertThreshold)

  return (
    <div className="result">
      <div className="result__summary">
        <ScoreGauge score={analysis.overallScore} />
        <div className="result__verdict">
          <VerdictBadge verdict={analysis.verdict} />
          <h3 className="result__title">{analysis.title}</h3>
          <p className="muted">{VERDICT_META[analysis.verdict].description}</p>
          <p className="muted small">Analyzed {formatDateTime(analysis.createdAt)}</p>
          {analysis.sourceUrl && (
            <a className="link small" href={analysis.sourceUrl} target="_blank" rel="noreferrer">
              Open source ↗
            </a>
          )}
        </div>
      </div>

      {lowCredibility && (
        <p className="alert alert--warning" role="status">
          Score is below your alert threshold ({alertThreshold}). Manual fact-checking is recommended.
        </p>
      )}

      <h4 className="section-title">Breakdown by modality</h4>
      <ul className="modality-list">
        {analysis.modalities.map((m) => (
          <li key={m.modality} className="modality">
            <div className="modality__head">
              <span className="modality__name">{MODALITY_LABELS[m.modality]}</span>
              <span className={`modality__score tone--${scoreTone(m.score)}`}>{m.score}</span>
            </div>
            <div className="bar" aria-hidden="true">
              <div className={`bar__fill tone-bg--${scoreTone(m.score)}`} style={{ width: `${m.score}%` }} />
            </div>
            <ul className="signals">
              {m.signals.map((signal) => (
                <li key={signal}>{signal}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )
}
