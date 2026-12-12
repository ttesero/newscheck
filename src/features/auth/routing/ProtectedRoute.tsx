import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/app/hooks'
import { Spinner } from '@/shared/ui'
import { selectCurrentUser, selectSessionChecked } from '../model/authSlice'
import type { Role } from '../types'

interface ProtectedRouteProps {
  /** If set, only these roles may enter; others are sent to /forbidden. */
  allowedRoles?: Role[]
  children?: ReactNode
}

/**
 * Route guard. Waits for the stored session to be checked, redirects
 * guests to /login (remembering where they wanted to go) and blocks
 * users whose role is not allowed.
 */
export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  const user = useAppSelector(selectCurrentUser)
  const sessionChecked = useAppSelector(selectSessionChecked)
  const location = useLocation()

  if (!sessionChecked) return <Spinner label="Checking session…" />

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/forbidden" replace />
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
