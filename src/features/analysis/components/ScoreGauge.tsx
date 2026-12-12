import { scoreTone } from '../lib/verdict'

interface ScoreGaugeProps {
  score: number
  size?: number
}

/** Circular credibility score, 0–100. */
export function ScoreGauge({ score, size = 132 }: ScoreGaugeProps) {
  const stroke = 12
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - score / 100)

  return (
    <div className={`gauge gauge--${scoreTone(score)}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="gauge__track" cx={size / 2} cy={size / 2} r={radius} strokeWidth={stroke} />
        <circle
          className="gauge__value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="gauge__label">
        <span className="gauge__score">{score}</span>
        <span className="gauge__caption">/ 100</span>
      </div>
      <span className="sr-only">Credibility score {score} out of 100</span>
    </div>
  )
}
