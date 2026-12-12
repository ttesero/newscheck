interface StatCardProps {
  label: string
  value: string | number
  hint?: string
  tone?: 'neutral' | 'credible' | 'questionable' | 'fake'
}

export function StatCard({ label, value, hint, tone = 'neutral' }: StatCardProps) {
  return (
    <div className={`stat stat--${tone}`}>
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value}</span>
      {hint && <span className="stat__hint">{hint}</span>}
    </div>
  )
}
