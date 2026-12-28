import { describe, expect, it } from 'vitest'
import type { ManagedUser } from '../types'
import { fetchUserById, fetchUsers, usersReducer } from './usersSlice'

const user = (id: string, name: string): ManagedUser => ({
  id,
  name,
  email: `${id}@newscheck.kz`,
  role: 'user',
  organization: 'Test',
  createdAt: '2026-12-01T00:00:00.000Z',
  status: 'active',
  lastActiveAt: '2026-12-20T00:00:00.000Z',
  analysesCount: 0,
})

/** Race conditions: answers can come back in a different order than the requests were sent. */
describe('usersSlice race protection', () => {
  it('a late answer of an OLD list request does not overwrite the newer one', () => {
    let state = usersReducer(undefined, fetchUsers.pending('req-old', {}))
    state = usersReducer(state, fetchUsers.pending('req-new', { role: 'admin' }))
    state = usersReducer(state, fetchUsers.fulfilled([user('u1', 'Admin')], 'req-new', { role: 'admin' }))
    // the slow first request finishes last
    state = usersReducer(state, fetchUsers.fulfilled([user('u1', 'Admin'), user('u3', 'User')], 'req-old', {}))
    expect(state.listIds).toEqual(['u1'])
    expect(state.list.status).toBe('succeeded')
  })

  it('an aborted request does not show an error', () => {
    let state = usersReducer(undefined, fetchUsers.pending('req-1', {}))
    const abortError = Object.assign(new Error('Aborted'), { name: 'AbortError' })
    state = usersReducer(state, fetchUsers.rejected(abortError, 'req-1', {}))
    expect(state.list.status).toBe('loading')
    expect(state.list.error).toBeNull()
  })

  it('the answer for a user we already navigated away from is ignored', () => {
    let state = usersReducer(undefined, fetchUserById.pending('r1', 'u4'))
    state = usersReducer(state, fetchUserById.pending('r2', 'u5'))
    state = usersReducer(state, fetchUserById.rejected(null, 'r1', 'u4', 'NOT_FOUND'))
    expect(state.details.userId).toBe('u5')
    expect(state.details.notFound).toBe(false)
    expect(state.details.status).toBe('loading')
  })
})
