/**
 * Public API of the auth feature.
 * Other parts of the app import ONLY from here, never from internal files.
 */
export { LoginContainer } from './containers/LoginContainer'
export { ProfileContainer } from './containers/ProfileContainer'
export { GuestOnlyRoute, ProtectedRoute } from './routing/ProtectedRoute'
export { useAuth } from './hooks/useAuth'
export {
  authReducer,
  login,
  logout,
  restoreSession,
  selectCurrentUser,
  selectIsAuthenticated,
  selectSessionChecked,
} from './model/authSlice'
export { ROLE_LABELS } from './types'
export type { ProfileUpdate, Role, User } from './types'
