import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { MODALITY_LABELS, VERDICT_META, VERDICTS, type Verdict } from '@/features/analysis'
import { formatShortDate } from '@/shared/lib/format'
import type { DashboardStats } from '../types'

/** Chart colors come from CSS variables so they follow the light/dark theme. */
const VERDICT_COLORS: Record<Verdict, string> = {
  credible: 'var(--color-credible)',
  questionable: 'var(--color-questionable)',
  fake: 'var(--color-fake)',
}

const axisProps = { stroke: 'var(--color-text-muted)', fontSize: 12, tickLine: false }
const tooltipStyle = {
  contentStyle: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 8,
    color: 'var(--color-text)',
  },
}

export function VerdictPieChart({ byVerdict }: Pick<DashboardStats, 'byVerdict'>) {
  const data = VERDICTS.map((v) => ({ key: v, name: VERDICT_META[v].label, value: byVerdict[v] }))
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={2}>
          {data.map((d) => (
            <Cell key={d.key} fill={VERDICT_COLORS[d.key]} stroke="var(--color-surface)" />
          ))}
        </Pie>
        <Tooltip {...tooltipStyle} />
        <Legend verticalAlign="bottom" iconType="circle" />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function ModalityBarChart({ averageByModality }: Pick<DashboardStats, 'averageByModality'>) {
  const data = averageByModality.map((m) => ({ name: MODALITY_LABELS[m.modality], average: m.average }))
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis dataKey="name" {...axisProps} />
        <YAxis domain={[0, 100]} {...axisProps} />
        <Tooltip {...tooltipStyle} cursor={{ fill: 'var(--color-hover)' }} />
        <Bar dataKey="average" name="Average score" fill="var(--color-primary)" radius={[6, 6, 0, 0]} maxBarSize={56} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function TrendLineChart({ trend }: Pick<DashboardStats, 'trend'>) {
  const data = trend.map((p) => ({ ...p, label: formatShortDate(p.date) }))
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis dataKey="label" {...axisProps} />
        <YAxis allowDecimals={false} {...axisProps} />
        <Tooltip {...tooltipStyle} />
        <Legend iconType="circle" />
        {VERDICTS.map((v) => (
          <Line
            key={v}
            type="monotone"
            dataKey={v}
            name={VERDICT_META[v].label}
            stroke={VERDICT_COLORS[v]}
            strokeWidth={2}
            dot={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}
