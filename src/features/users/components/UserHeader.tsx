import { NavLink } from 'react-router-dom'
import type { ManagedUser } from '../types'
import { RoleBadge, StatusBadge } from './UserBadges'

const TABS = [
  { to: '', label: 'Overview', end: true },
  { to: 'activity', label: 'Activity', end: false },
  { to: 'access', label: 'Access', end: false },
]

/** Header of the user page + tabs. Each tab is a nested route: /admin/users/:userId/(activity|access). */
export function UserHeader({ user }: { user: ManagedUser }) {
  return (
    <div className="user-header">
      <div className="user-header__main">
        <span className="avatar avatar--lg" aria-hidden="true">
          {user.name.charAt(0)}
        </span>
        <div>
          <h2 className="user-header__name">{user.name}</h2>
          <p className="muted">{user.email}</p>
        </div>
        <div className="user-header__badges">
          <RoleBadge role={user.role} />
          <StatusBadge status={user.status} />
        </div>
      </div>
      <nav className="tabs" aria-label="User sections">
        {TABS.map((tab) => (
          <NavLink key={tab.label} to={tab.to} end={tab.end} className={({ isActive }) => `tabs__link ${isActive ? 'is-active' : ''}`}>
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
