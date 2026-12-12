import { useLocation, useNavigate } from 'react-router-dom'
import { LoginForm } from '../components/LoginForm'
import { useAuth } from '../hooks/useAuth'
import type { LoginCredentials } from '../types'

/** Container: connects LoginForm to state and navigation. */
export function LoginContainer() {
  const { login, loginStatus, loginError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/'

  const handleSubmit = async (credentials: LoginCredentials) => {
    try {
      await login(credentials)
      navigate(redirectTo, { replace: true })
    } catch {
      // error is already in the store and rendered by LoginForm
    }
  }

  return <LoginForm isLoading={loginStatus === 'loading'} error={loginError} onSubmit={handleSubmit} />
}
