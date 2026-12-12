import { Card } from '@/shared/ui'
import { formatDateTime } from '@/shared/lib/format'
import type { DashboardStats } from '../types'
import { ModalityBarChart, TrendLineChart, VerdictPieChart } from './Charts'
import { StatCard } from './StatCard'

/** Presenter: receives ready statistics and only renders them. */
export function DashboardView({ stats }: { stats: DashboardStats }) {
  const share = (n: number) => (stats.total ? `${Math.round((n / stats.total) * 100)}% of all` : '—')

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <StatCard label="Analyzed news" value={stats.total} hint={`Updated ${formatDateTime(stats.generatedAt)}`} />
        <StatCard label="Average credibility" value={stats.averageScore} hint="out of 100" />
        <StatCard label="Credible" value={stats.byVerdict.credible} hint={share(stats.byVerdict.credible)} tone="credible" />
        <StatCard label="Likely fake" value={stats.byVerdict.fake} hint={share(stats.byVerdict.fake)} tone="fake" />
      </div>

      <div className="charts-grid">
        <Card title="Verdict distribution">
          <VerdictPieChart byVerdict={stats.byVerdict} />
        </Card>
        <Card title="Average score by modality" subtitle="Lower = this modality more often reveals manipulation">
          <ModalityBarChart averageByModality={stats.averageByModality} />
        </Card>
      </div>

      <Card title="Verdicts over the last 14 days">
        <TrendLineChart trend={stats.trend} />
      </Card>
    </div>
  )
}
