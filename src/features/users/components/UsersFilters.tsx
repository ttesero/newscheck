import { ROLE_LABELS, ROLES, type Role } from '@/features/auth'
import { USER_STATUSES, type UserStatus } from '../types'

interface UsersFiltersProps {
  search: string
  role: Role | ''
  status: UserStatus | ''
  onSearchChange: (value: string) => void
  onRoleChange: (value: Role | '') => void
  onStatusChange: (value: UserStatus | '') => void
  onClear: () => void
}

export function UsersFilters({ search, role, status, onSearchChange, onRoleChange, onStatusChange, onClear }: UsersFiltersProps) {
  const hasFilters = Boolean(search || role || status)
  return (
    <div className="filters" role="search">
      <label className="sr-only" htmlFor="users-search">
        Search users
      </label>
      <input
        id="users-search"
        className="input"
        type="search"
        placeholder="Name, email or organization…"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <label className="sr-only" htmlFor="users-role">
        Filter by role
      </label>
      <select id="users-role" className="input select" value={role} onChange={(e) => onRoleChange(e.target.value as Role | '')}>
        <option value="">All roles</option>
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {ROLE_LABELS[r]}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor="users-status">
        Filter by status
      </label>
      <select id="users-status" className="input select" value={status} onChange={(e) => onStatusChange(e.target.value as UserStatus | '')}>
        <option value="">Any status</option>
        {USER_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s === 'active' ? 'Active' : 'Blocked'}
          </option>
        ))}
      </select>
      {hasFilters && (
        <button type="button" className="link-btn" onClick={onClear}>
          Clear
        </button>
      )}
    </div>
  )
}
