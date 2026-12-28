/**
 * Public API of the auth feature.
 * Other parts of the app import ONLY from here, never from internal files.
 */
export { LoginContainer } from './containers/LoginContainer'
export { ProfileContainer } from './containers/ProfileContainer'
export { PermissionMatrix } from './components/PermissionMatrix'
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
export { ALL_PERMISSIONS, can, PERMISSION_LABELS, ROLE_PERMISSIONS, type Permission } from './lib/permissions'
export { ROLE_LABELS, ROLES } from './types'
export type { ProfileUpdate, Role, User } from './types'
