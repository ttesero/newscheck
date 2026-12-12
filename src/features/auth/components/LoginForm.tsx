import { useState, type FormEvent } from 'react'
import { Button, FormField } from '@/shared/ui'
import type { LoginCredentials } from '../types'

const DEMO_ACCOUNTS: Array<LoginCredentials & { label: string }> = [
  { label: 'Admin', email: 'admin@newscheck.kz', password: 'admin123' },
  { label: 'Analyst', email: 'analyst@newscheck.kz', password: 'analyst123' },
  { label: 'User', email: 'user@newscheck.kz', password: 'user123' },
]

interface LoginFormProps {
  isLoading: boolean
  error: string | null
  onSubmit: (credentials: LoginCredentials) => void
}

/** Presenter: renders the form and reports input upward. Knows nothing about Redux or the API. */
export function LoginForm({ isLoading, error, onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSubmit({ email: email.trim(), password })
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <FormField id="email" label="Email">
        <input
          id="email"
          type="email"
          className="input"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </FormField>
      <FormField id="password" label="Password">
        <input
          id="password"
          type="password"
          className="input"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </FormField>

      {error && (
        <p className="alert alert--error" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" isLoading={isLoading} disabled={!email || !password} className="btn--block">
        Sign in
      </Button>

      <div className="demo-accounts">
        <p className="demo-accounts__title">Demo accounts (click to fill)</p>
        <div className="demo-accounts__list">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              className="chip"
              onClick={() => {
                setEmail(account.email)
                setPassword(account.password)
              }}
            >
              {account.label}
            </button>
          ))}
        </div>
      </div>
    </form>
  )
}
