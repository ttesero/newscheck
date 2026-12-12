import { useState, type FormEvent } from 'react'
import { formatDateTime } from '@/shared/lib/format'
import { Button, FormField } from '@/shared/ui'
import { ROLE_LABELS, type ProfileUpdate, type User } from '../types'

interface ProfileFormProps {
  user: User
  isSaving: boolean
  error: string | null
  saved: boolean
  onSave: (patch: ProfileUpdate) => void
}

export function ProfileForm({ user, isSaving, error, saved, onSave }: ProfileFormProps) {
  const [name, setName] = useState(user.name)
  const [organization, setOrganization] = useState(user.organization)
  const isDirty = name !== user.name || organization !== user.organization
  const nameError = name.trim().length < 2 ? 'Name must be at least 2 characters' : undefined

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (nameError) return
    onSave({ name: name.trim(), organization: organization.trim() })
  }

  return (
    <div className="profile">
      <div className="profile__summary">
        <div className="avatar avatar--lg" aria-hidden="true">
          {user.name.charAt(0)}
        </div>
        <div>
          <p className="profile__name">{user.name}</p>
          <p className="muted">{user.email}</p>
          <span className={`role-badge role-badge--${user.role}`}>{ROLE_LABELS[user.role]}</span>
          <p className="muted small">Member since {formatDateTime(user.createdAt)}</p>
        </div>
      </div>

      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <FormField id="profile-name" label="Full name" error={isDirty ? nameError : undefined}>
          <input id="profile-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </FormField>
        <FormField id="profile-org" label="Organization">
          <input
            id="profile-org"
            className="input"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
          />
        </FormField>
        {error && (
          <p className="alert alert--error" role="alert">
            {error}
          </p>
        )}
        {saved && !isDirty && <p className="alert alert--success">Profile saved</p>}
        <div>
          <Button type="submit" isLoading={isSaving} disabled={!isDirty || Boolean(nameError)}>
            Save changes
          </Button>
        </div>
      </form>
    </div>
  )
}
