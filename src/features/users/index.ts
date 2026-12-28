/**
 * Public API of the users feature (admin module, Assignment 3).
 * Only administrators reach it: the routes are guarded by the `users:manage` permission
 * and the mock API checks the same permission.
 */
export { UsersListContainer } from './containers/UsersListContainer'
export { UserDetailsLayout } from './containers/UserDetailsLayout'
export { UserAccessTab, UserActivityTab, UserOverviewTab } from './containers/UserTabs'
export { UserCrumb } from './components/UserCrumb'
export { usersReducer } from './model/usersSlice'
export type { ManagedUser, UsersQuery, UserStatus, UserUpdate } from './types'
export { USER_STATUSES } from './types'
