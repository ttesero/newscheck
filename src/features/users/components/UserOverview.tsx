import { formatDateTime } from '@/shared/lib/format'
import type { ManagedUser } from '../types'

export function UserOverview({ user }: { user: ManagedUser }) {
  const rows: Array<[string, string]> = [
    ['User id', user.id],
    ['Organization', user.organization],
    ['Registered', formatDateTime(user.createdAt)],
    ['Last active', formatDateTime(user.lastActiveAt)],
    ['Analyses submitted', String(user.analysesCount)],
  ]
  return (
    <dl className="details-list">
      {rows.map(([label, value]) => (
        <div key={label} className="details-list__row">
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
