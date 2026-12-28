import { Link, useLocation } from 'react-router-dom'
import { formatDateTime } from '@/shared/lib/format'
import type { ManagedUser } from '../types'
import { RoleBadge, StatusBadge } from './UserBadges'

export function UsersTable({ users }: { users: ManagedUser[] }) {
  const location = useLocation()
  // remember the filtered list, so "back" returns to exactly this view
  const from = location.pathname + location.search

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th scope="col">User</th>
            <th scope="col">Role</th>
            <th scope="col">Status</th>
            <th scope="col">Organization</th>
            <th scope="col" className="num">
              Analyses
            </th>
            <th scope="col">Last active</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <Link className="link table__title" to={user.id} state={{ from }}>
                  {user.name}
                </Link>
                <div className="muted small">{user.email}</div>
              </td>
              <td>
                <RoleBadge role={user.role} />
              </td>
              <td>
                <StatusBadge status={user.status} />
              </td>
              <td className="muted">{user.organization}</td>
              <td className="num">{user.analysesCount}</td>
              <td className="muted nowrap">{formatDateTime(user.lastActiveAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
