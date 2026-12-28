import { Link, Outlet, useLocation, useParams } from 'react-router-dom'
import { useDocumentTitle } from '@/shared/hooks'
import { navMemory } from '@/shared/lib/navMemory'
import { AsyncView, Card, EmptyState } from '@/shared/ui'
import { UserHeader } from '../components/UserHeader'
import type { UserOutletContext } from '../hooks/useSelectedUser'
import { useManagedUser } from '../hooks/useUsers'

/**
 * Layout route for /admin/users/:userId and its nested tabs.
 * The id comes from the URL; the layout loads the user once (or takes it from
 * the cache) and every tab below renders inside <Outlet />.
 */
export function UserDetailsLayout() {
  const { userId = '' } = useParams()
  const location = useLocation()
  const { user, status, error, notFound, reload } = useManagedUser(userId)
  useDocumentTitle(user ? `${user.name} · Users` : 'User')

  // back to the exact list view we came from (filters included)
  const backTo = (location.state as { from?: string } | null)?.from ?? navMemory.withSearch('/admin/users')

  if (notFound) {
    return (
      <EmptyState
        title="404 — User not found"
        description={`There is no user with id "${userId}".`}
        action={
          <Link className="btn btn--primary" to={backTo}>
            Back to users
          </Link>
        }
      />
    )
  }

  return (
    <Card
      actions={
        <Link className="link" to={backTo}>
          ← All users
        </Link>
      }
    >
      <AsyncView status={status} error={error} onRetry={reload} hasData={Boolean(user)} loadingLabel="Loading user…">
        {user && (
          <>
            <UserHeader user={user} />
            <div className="tab-panel">
              <Outlet context={{ user } satisfies UserOutletContext} />
            </div>
          </>
        )}
      </AsyncView>
    </Card>
  )
}
