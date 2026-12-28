import { isRouteErrorResponse, Link, Navigate, useRouteError } from 'react-router-dom'
import { useAuth } from '@/features/auth'
import { useDocumentTitle } from '@/shared/hooks'
import { EmptyState } from '@/shared/ui'

/**
 * Small pages that are always needed are loaded eagerly from here.
 * Every other page lives in its own file and is lazy-loaded by the router
 * (React.lazy), so its code is downloaded only when the page is opened.
 */

export function HomeRedirect() {
  const { can } = useAuth()
  return <Navigate to={can('dashboard:view') ? '/dashboard' : '/analyze'} replace />
}

export function ForbiddenPage() {
  useDocumentTitle('Access denied')
  return (
    <div className="center-page">
      <EmptyState
        title="403 — Access denied"
        description="Your role does not have permission to open this page."
        action={<Link className="btn btn--primary" to="/">Go home</Link>}
      />
    </div>
  )
}

export function NotFoundPage() {
  useDocumentTitle('Not found')
  return (
    <div className="center-page">
      <EmptyState
        title="404 — Page not found"
        action={<Link className="btn btn--primary" to="/">Go home</Link>}
      />
    </div>
  )
}

/**
 * Catches anything that crashes while rendering a route, including a lazy
 * page chunk that failed to download (e.g. the network dropped after a deploy).
 */
export function RouteErrorPage() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : 'Unknown error'
  return (
    <div className="center-page">
      <EmptyState
        title="Something went wrong"
        description={message}
        action={
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
            Reload the page
          </button>
        }
      />
    </div>
  )
}
