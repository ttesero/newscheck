import { httpClient } from '@/core/api/httpClient'
import type { AuthResponse, LoginCredentials, ProfileUpdate, User } from '../types'

/** Data access for the auth feature. No React, no Redux — just HTTP. */
export const authApi = {
  login: (credentials: LoginCredentials) => httpClient.post<AuthResponse>('/auth/login', credentials),
  me: () => httpClient.get<User>('/auth/me'),
  updateProfile: (patch: ProfileUpdate) => httpClient.patch<User>('/auth/profile', patch),
}
