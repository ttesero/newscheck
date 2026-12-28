import { useEffect } from 'react'
import { useAuth } from '@/features/auth'
import { AsyncView, EmptyState } from '@/shared/ui'
import { UserAccessForm } from '../components/UserAccessForm'
import { UserActivityTable } from '../components/UserActivityTable'
import { UserOverview } from '../components/UserOverview'
import { useUpdateUser, useUserActivity } from '../hooks/useUsers'
import { useSelectedUser } from '../hooks/useSelectedUser'

/** /admin/users/:userId (index tab) */
export function UserOverviewTab() {
  const user = useSelectedUser()
  return <UserOverview user={user} />
}

/** /admin/users/:userId/activity — loads the analyses of this user. */
export function UserActivityTab() {
  const user = useSelectedUser()
  const { items, status, error, reload } = useUserActivity(user.id)
  return (
    <AsyncView status={status} error={error} onRetry={reload} hasData={items.length > 0} loadingLabel="Loading activity…">
      {items.length === 0 ? (
        <EmptyState title="No analyses yet" description="This user has not submitted any news." />
      ) : (
        <UserActivityTable items={items} />
      )}
    </AsyncView>
  )
}

/** /admin/users/:userId/access — change role or block the account. */
export function UserAccessTab() {
  const user = useSelectedUser()
  const { user: me } = useAuth()
  const { save, reset, status, error } = useUpdateUser()

  // forget the previous save result when another user is opened
  useEffect(() => {
    reset()
  }, [reset, user.id])

  return (
    <UserAccessForm
      key={user.id}
      user={user}
      isSelf={me?.id === user.id}
      status={status}
      error={error}
      onSave={(changes) => save(user.id, changes)}
    />
  )
}
