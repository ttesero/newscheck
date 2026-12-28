import { describe, expect, it } from 'vitest'
import type { ManagedUser } from '@/features/users'

/**
 * Server-side checks: even if someone bypasses the UI (types a URL, calls the API
 * from the console), the mock backend refuses. These tests call the API directly.
 */
const API = 'http://localhost/api'
const as = (userId?: string): HeadersInit =>
  userId ? { Authorization: `Bearer mock-token-${userId}`, 'Content-Type': 'application/json' } : {}

describe('API access control', () => {
  it.each([
    [undefined, 401],
    ['u3', 403], // user
    ['u2', 403], // manager
    ['u1', 200], // admin
  ])('GET /users as %s → %i', async (userId, status) => {
    const res = await fetch(`${API}/users`, { headers: as(userId) })
    expect(res.status).toBe(status)
  })

  it('admin gets the full list with admin-only fields and without passwords', async () => {
    const res = await fetch(`${API}/users`, { headers: as('u1') })
    const users = (await res.json()) as Array<ManagedUser & { password?: string }>
    expect(users.length).toBe(12)
    expect(users.every((u) => u.password === undefined && typeof u.analysesCount === 'number')).toBe(true)
  })

  it.each([
    ['/stats', 'u3', 403],
    ['/stats', 'u2', 200],
    ['/dataset', 'u3', 403],
  ])('GET %s as %s → %i', async (path, userId, status) => {
    const res = await fetch(`${API}${path}`, { headers: as(userId) })
    expect(res.status).toBe(status)
  })

  it('a manager cannot change roles even by calling the API directly', async () => {
    const res = await fetch(`${API}/users/u3`, { method: 'PATCH', headers: as('u2'), body: JSON.stringify({ role: 'admin' }) })
    expect(res.status).toBe(403)
  })

  it('an admin cannot demote or block themselves', async () => {
    const res = await fetch(`${API}/users/u1`, { method: 'PATCH', headers: as('u1'), body: JSON.stringify({ role: 'user' }) })
    expect(res.status).toBe(400)
  })

  it('a blocked account cannot sign in, and its old token stops working', async () => {
    const login = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'timur@newscheck.kz', password: 'demo123' }),
    })
    expect(login.status).toBe(403)
    const me = await fetch(`${API}/auth/me`, { headers: as('u7') })
    expect(me.status).toBe(401)
  })

  it('a regular user sees only their own analyses', async () => {
    const res = await fetch(`${API}/analyses`, { headers: as('u3') })
    const items = (await res.json()) as Array<{ authorId: string }>
    expect(items.length).toBeGreaterThan(0)
    expect(items.every((a) => a.authorId === 'u3')).toBe(true)
  })
})
