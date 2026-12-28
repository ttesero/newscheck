import { ROLE_LABELS, type Role } from '@/features/auth'
import type { UserStatus } from '../types'

export function RoleBadge({ role }: { role: Role }) {
  return <span className={`role-badge role-badge--inline role-badge--${role}`}>{ROLE_LABELS[role]}</span>
}

export function StatusBadge({ status }: { status: UserStatus }) {
  return <span className={`status status--${status}`}>{status === 'active' ? 'Active' : 'Blocked'}</span>
}
