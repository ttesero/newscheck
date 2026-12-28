import type { Role, User } from '@/features/auth'

export type UserStatus = 'active' | 'blocked'

export const USER_STATUSES: UserStatus[] = ['active', 'blocked']

/** A user account as the admin sees it (extra fields the user never gets about themselves). */
export interface ManagedUser extends User {
  status: UserStatus
  lastActiveAt: string
  analysesCount: number
}

/** Filters of the users list; they are stored in the URL query string. */
export interface UsersQuery {
  search?: string
  role?: Role
  status?: UserStatus
}

export interface UserUpdate {
  role?: Role
  status?: UserStatus
}
