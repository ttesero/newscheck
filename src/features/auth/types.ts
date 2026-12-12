export type Role = 'admin' | 'analyst' | 'user'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  organization: string
  createdAt: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  user: User
  token: string
}

export type ProfileUpdate = Partial<Pick<User, 'name' | 'organization'>>

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  analyst: 'Analyst',
  user: 'User',
}
