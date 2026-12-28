import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useDebounce, useRememberSearch } from '@/shared/hooks'
import { AsyncView, Card, EmptyState } from '@/shared/ui'
import { UsersFilters } from '../components/UsersFilters'
import { UsersTable } from '../components/UsersTable'
import { useUsersList } from '../hooks/useUsers'
import { parseRole, parseStatus } from '../lib/query'

/**
 * /admin/users?q=…&role=…&status=…
 * The filters live in the URL: the view can be bookmarked, survives a reload,
 * and is restored when you come back from a user page.
 */
export function UsersListContainer() {
  useRememberSearch()
  const [params, setParams] = useSearchParams()
  const role = parseRole(params.get('role'))
  const status = parseStatus(params.get('status'))
  const [search, setSearch] = useState(params.get('q') ?? '')
  const debouncedSearch = useDebounce(search.trim(), 300)

  const {
    users,
    status: requestStatus,
    error,
    reload,
  } = useUsersList({
    search: debouncedSearch || undefined,
    role: role || undefined,
    status: status || undefined,
  })

  const updateParam = (key: string, value: string) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  }

  const handleSearchChange = (value: string) => {
    setSearch(value)
    updateParam('q', value.trim())
  }

  const handleClear = () => {
    setSearch('')
    setParams({}, { replace: true })
  }

  return (
    <Card
      title="Users"
      subtitle={requestStatus === 'succeeded' ? `${users.length} account(s)` : undefined}
      actions={
        <UsersFilters
          search={search}
          role={role}
          status={status}
          onSearchChange={handleSearchChange}
          onRoleChange={(v) => updateParam('role', v)}
          onStatusChange={(v) => updateParam('status', v)}
          onClear={handleClear}
        />
      }
    >
      <AsyncView status={requestStatus} error={error} onRetry={reload} hasData={users.length > 0} loadingLabel="Loading users…">
        {users.length === 0 ? (
          <EmptyState title="No users found" description="Try another search or clear the filters." />
        ) : (
          <div className={requestStatus === 'loading' ? 'is-stale' : undefined}>
            <UsersTable users={users} />
          </div>
        )}
      </AsyncView>
    </Card>
  )
}
