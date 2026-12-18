import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '@/features/auth'
import { useDocumentTitle } from '@/shared/hooks'
import { EmptyState } from '@/shared/ui'

/**
 * Small pages that are always needed are loaded eagerly from here.
 * Every other page lives in its own file and is lazy-loaded by the router
 * (React.lazy), so its code is downloaded only when the page is opened.
 */

export function HomeRedirect() {
  const { hasRole } = useAuth()
  return <Navigate to={hasRole('admin', 'analyst') ? '/dashboard' : '/analyze'} replace />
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
