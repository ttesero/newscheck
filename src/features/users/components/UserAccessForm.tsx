import { useState, type FormEvent } from 'react'
import { ROLE_LABELS, ROLE_PERMISSIONS, ROLES, type Role } from '@/features/auth'
import type { AsyncStatus } from '@/shared/lib/async'
import { Button } from '@/shared/ui'
import type { ManagedUser, UserStatus, UserUpdate } from '../types'

interface UserAccessFormProps {
  user: ManagedUser
  /** true when the admin opened their own account */
  isSelf: boolean
  status: AsyncStatus
  error: string | null
  onSave: (changes: UserUpdate) => void
}

export function UserAccessForm({ user, isSelf, status, error, onSave }: UserAccessFormProps) {
  const [role, setRole] = useState<Role>(user.role)
  const [userStatus, setUserStatus] = useState<UserStatus>(user.status)
  const changed = role !== user.role || userStatus !== user.status

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSave({ role, status: userStatus })
  }

  return (
    <form className="form-grid access-form" onSubmit={handleSubmit}>
      {isSelf && (
        <p className="notice">
          This is your own account. You cannot change your own role or block yourself, so the admin panel can never be left without an
          administrator.
        </p>
      )}

      <fieldset className="access-form__roles" disabled={isSelf}>
        <legend className="field__label">Role</legend>
        {ROLES.map((r) => (
          <label key={r} className={`choice ${role === r ? 'is-checked' : ''}`}>
            <input type="radio" name="role" value={r} checked={role === r} onChange={() => setRole(r)} />
            <span>
              <strong>{ROLE_LABELS[r]}</strong>
              <span className="muted small"> · {ROLE_PERMISSIONS[r].length} permissions</span>
            </span>
          </label>
        ))}
      </fieldset>

      <label className="switch">
        <input
          type="checkbox"
          checked={userStatus === 'blocked'}
          disabled={isSelf}
          onChange={(e) => setUserStatus(e.target.checked ? 'blocked' : 'active')}
        />
        <span>Block this account (the user is signed out and cannot sign in)</span>
      </label>

      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
      {status === 'succeeded' && !changed && <p className="field__hint">Saved.</p>}

      <div className="form-actions">
        <Button type="submit" disabled={isSelf || !changed || status === 'loading'}>
          {status === 'loading' ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </form>
  )
}
