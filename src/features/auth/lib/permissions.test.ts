import { describe, expect, it } from 'vitest'
import { ALL_PERMISSIONS, can, ROLE_PERMISSIONS, type Permission } from './permissions'
import type { Role } from '../types'

/** The expected matrix, written out by hand: if someone changes ROLE_PERMISSIONS by mistake, this test fails. */
const EXPECTED: Record<Permission, Record<Role, boolean>> = {
  'analyses:create': { admin: true, manager: true, user: true },
  'analyses:read-own': { admin: true, manager: true, user: true },
  'analyses:read-all': { admin: true, manager: true, user: false },
  'dashboard:view': { admin: true, manager: true, user: false },
  'dataset:view': { admin: true, manager: true, user: false },
  'users:manage': { admin: true, manager: false, user: false },
  'settings:developer': { admin: true, manager: false, user: false },
}

describe('role → permission matrix', () => {
  const cases = ALL_PERMISSIONS.flatMap((permission) =>
    (Object.keys(ROLE_PERMISSIONS) as Role[]).map((role) => [role, permission, EXPECTED[permission][role]] as const),
  )

  it.each(cases)('%s → %s = %s', (role, permission, expected) => {
    expect(can(role, permission)).toBe(expected)
  })

  it('administrator has every permission', () => {
    expect(ALL_PERMISSIONS.every((p) => can('admin', p))).toBe(true)
  })

  it('a missing or unknown role has no permissions', () => {
    expect(can(null, 'analyses:create')).toBe(false)
    expect(can(undefined, 'analyses:create')).toBe(false)
    expect(can('hacker' as Role, 'users:manage')).toBe(false)
  })
})
