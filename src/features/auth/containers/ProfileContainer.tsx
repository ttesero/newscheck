import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Card } from '@/shared/ui'
import { ProfileForm } from '../components/ProfileForm'
import { selectCurrentUser, selectProfileError, selectProfileStatus, updateProfile } from '../model/authSlice'
import type { ProfileUpdate } from '../types'

export function ProfileContainer() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectCurrentUser)
  const status = useAppSelector(selectProfileStatus)
  const error = useAppSelector(selectProfileError)

  if (!user) return null

  const handleSave = (patch: ProfileUpdate) => {
    dispatch(updateProfile(patch))
  }

  return (
    <Card title="Profile" subtitle="Your account details">
      <ProfileForm
        key={user.name + user.organization}
        user={user}
        isSaving={status === 'loading'}
        error={error}
        saved={status === 'succeeded'}
        onSave={handleSave}
      />
    </Card>
  )
}
