import { NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router-dom'
import { can, ROLE_LABELS, useAuth, type Permission } from '@/features/auth'
import { NotificationBell, ToastStack } from '@/features/notifications'
import { navMemory } from '@/shared/lib/navMemory'
import { Breadcrumbs } from './Breadcrumbs'

interface NavItem {
  to: string
  label: string
  icon: string
  /** if set, the link is shown only to roles with this permission */
  permission?: Permission
}

/** Navigation is filtered by permission — users never see links they cannot open. */
const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z', permission: 'dashboard:view' },
  { to: '/dataset', label: 'Dataset', icon: 'M3 3h18v18H3zM3 9h18M3 15h18M9 9v12', permission: 'dataset:view' },
  { to: '/analyze', label: 'Analyze news', icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.35-4.35' },
  { to: '/history', label: 'History', icon: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l4 2' },
  { to: '/profile', label: 'Profile', icon: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8z' },
  { to: '/settings', label: 'Settings', icon: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6' },
  { to: '/admin', label: 'Admin', icon: 'M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6zM9 12l2 2 4-4', permission: 'users:manage' },
]

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  useLocation() // re-render on navigation so menu links pick up remembered filters
  if (!user) return null

  // explicit redirect without "from" state, so the next user starts on their own home page
  const handleLogout = async () => {
    await logout()
    navMemory.clear()
    navigate('/login', { replace: true })
  }

  const items = NAV_ITEMS.filter((item) => !item.permission || can(user.role, item.permission))

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__logo" aria-hidden="true">
            N
          </span>
          <span className="brand__name">NewsCheck</span>
        </div>
        <nav aria-label="Main">
          <ul className="nav">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink to={navMemory.withSearch(item.to)} className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={item.icon} />
                  </svg>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <p className="sidebar__footer">Multimodal credibility assessment · prototype</p>
      </aside>

      <div className="main">
        <header className="topbar">
          <Breadcrumbs />
          <div className="topbar__right">
            <NotificationBell />
            <div className="user-chip">
              <span className="avatar" aria-hidden="true">
                {user.name.charAt(0)}
              </span>
              <span className="user-chip__text">
                <span className="user-chip__name">{user.name}</span>
                <span className="user-chip__role">{ROLE_LABELS[user.role]}</span>
              </span>
            </div>
            <button type="button" className="btn btn--ghost" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
      <ToastStack />
      {/* back/forward restores the scroll position; new pages start at the top */}
      <ScrollRestoration />
    </div>
  )
}
