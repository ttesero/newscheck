export type Role = 'admin' | 'manager' | 'user'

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

export const ROLES: Role[] = ['admin', 'manager', 'user']

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  manager: 'Manager',
  user: 'User',
}
