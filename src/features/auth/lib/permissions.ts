import type { Role } from '../types'

/**
 * Role-based access control (Assignment 3).
 *
 * The whole permission model lives in ONE place. Routes, the sidebar,
 * buttons and the mock server all ask `can(role, permission)` instead of
 * checking role names, so adding a role or moving a permission means
 * changing only this table.
 */
export type Permission =
  'analyses:create' | 'analyses:read-own' | 'analyses:read-all' | 'dashboard:view' | 'dataset:view' | 'users:manage' | 'settings:developer'

export const PERMISSION_LABELS: Record<Permission, string> = {
  'analyses:create': 'Submit news for analysis',
  'analyses:read-own': 'See own analysis history',
  'analyses:read-all': 'See analyses of all users',
  'dashboard:view': 'Open the dashboard with statistics',
  'dataset:view': 'Open the 5,000-record dataset',
  'users:manage': 'Manage users: change roles, block accounts',
  'settings:developer': 'Developer settings (simulate API failures)',
}

export const ALL_PERMISSIONS = Object.keys(PERMISSION_LABELS) as Permission[]

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: ALL_PERMISSIONS,
  manager: ['analyses:create', 'analyses:read-own', 'analyses:read-all', 'dashboard:view', 'dataset:view'],
  user: ['analyses:create', 'analyses:read-own'],
}

/** Does this role have the permission? Unknown or missing roles have none. */
export function can(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false
}
