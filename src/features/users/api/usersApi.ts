import { httpClient } from '@/core/api/httpClient'
import type { Analysis } from '@/features/analysis'
import type { ManagedUser, UsersQuery, UserUpdate } from '../types'

/** "Courier" of the users feature: knows only the addresses. Admin-only on the server. */
export const usersApi = {
  list: (query: UsersQuery, signal?: AbortSignal) =>
    httpClient.get<ManagedUser[]>('/users', { query: { search: query.search, role: query.role, status: query.status }, signal }),
  getById: (id: string, signal?: AbortSignal) => httpClient.get<ManagedUser>(`/users/${id}`, { signal }),
  update: (id: string, changes: UserUpdate) => httpClient.patch<ManagedUser>(`/users/${id}`, changes),
  activity: (id: string, signal?: AbortSignal) => httpClient.get<Analysis[]>(`/users/${id}/analyses`, { signal }),
}
