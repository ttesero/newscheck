import { useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import {
  login as loginThunk,
  logout as logoutThunk,
  selectCurrentUser,
  selectIsAuthenticated,
  selectLoginError,
  selectLoginStatus,
} from '../model/authSlice'
import { can as canRole, type Permission } from '../lib/permissions'
import type { LoginCredentials, Role } from '../types'

/**
 * Facade over the auth slice. Components use this hook instead of
 * touching Redux directly, so the state library could be replaced later.
 */
export function useAuth() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectCurrentUser)
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const loginStatus = useAppSelector(selectLoginStatus)
  const loginError = useAppSelector(selectLoginError)

  const login = useCallback((credentials: LoginCredentials) => dispatch(loginThunk(credentials)).unwrap(), [dispatch])
  const logout = useCallback(() => dispatch(logoutThunk()), [dispatch])
  const hasRole = useCallback((...roles: Role[]) => (user ? roles.includes(user.role) : false), [user])
  const can = useCallback((permission: Permission) => canRole(user?.role, permission), [user])

  return { user, isAuthenticated, loginStatus, loginError, login, logout, hasRole, can }
}
