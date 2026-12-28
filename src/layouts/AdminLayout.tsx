import { NavLink, Outlet } from 'react-router-dom'
import { navMemory } from '@/shared/lib/navMemory'
import { PageHeader } from '@/shared/ui'

/**
 * Shared layout of the admin module (/admin/*). Only reachable with the
 * `users:manage` permission — the guard sits on the parent route.
 */
export function AdminLayout() {
  return (
    <>
      <PageHeader title="Administration" description="Accounts, roles and access rights. Visible to administrators only." />
      <nav className="tabs tabs--page" aria-label="Administration sections">
        <NavLink to={navMemory.withSearch('/admin/users')} className={({ isActive }) => `tabs__link ${isActive ? 'is-active' : ''}`}>
          Users
        </NavLink>
        <NavLink to="/admin/roles" className={({ isActive }) => `tabs__link ${isActive ? 'is-active' : ''}`}>
          Roles &amp; permissions
        </NavLink>
      </nav>
      <Outlet />
    </>
  )
}
