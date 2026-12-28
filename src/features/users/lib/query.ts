import { ROLES, type Role } from '@/features/auth'
import { USER_STATUSES, type UserStatus } from '../types'

/** Values from the URL are untrusted strings: accept only known roles / statuses. */
export const parseRole = (value: string | null): Role | '' => (value && (ROLES as string[]).includes(value) ? (value as Role) : '')

export const parseStatus = (value: string | null): UserStatus | '' =>
  value && (USER_STATUSES as string[]).includes(value) ? (value as UserStatus) : ''
