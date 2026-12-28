import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/app/hooks'
import { Spinner } from '@/shared/ui'
import { selectCurrentUser, selectSessionChecked } from '../model/authSlice'
import { can, type Permission } from '../lib/permissions'
import type { Role } from '../types'

interface ProtectedRouteProps {
  /** If set, only roles that have this permission may enter; others are sent to /forbidden. */
  permission?: Permission
  /** Alternative to `permission`: an explicit list of roles. */
  allowedRoles?: Role[]
  children?: ReactNode
}

/**
 * Route guard (protected route component). Waits for the stored session to be
 * checked, redirects guests to /login (remembering where they wanted to go) and
 * sends signed-in users without the required permission to /forbidden.
 * The guard only hides the UI; the API checks the same permissions again.
 */
export function ProtectedRoute({ permission, allowedRoles, children }: ProtectedRouteProps) {
  const user = useAppSelector(selectCurrentUser)
  const sessionChecked = useAppSelector(selectSessionChecked)
  const location = useLocation()

  if (!sessionChecked) return <Spinner label="Checking session…" />

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  const allowed = (!permission || can(user.role, permission)) && (!allowedRoles || allowedRoles.includes(user.role))
  if (!allowed) {
    return <Navigate to="/forbidden" replace state={{ from: location.pathname }} />
  }

  return children ? <>{children}</> : <Outlet />
}

/** Opposite guard for /login: signed-in users are sent to the app. */
export function GuestOnlyRoute({ children }: { children: ReactNode }) {
  const user = useAppSelector(selectCurrentUser)
  const sessionChecked = useAppSelector(selectSessionChecked)
  if (!sessionChecked) return <Spinner label="Checking session…" />
  return user ? <Navigate to="/" replace /> : <>{children}</>
}
