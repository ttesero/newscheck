import type { ReactNode } from 'react'
import type { AsyncStatus } from '@/shared/lib/async'
import { ErrorState } from './ErrorState'
import { Spinner } from './Spinner'

interface AsyncViewProps {
  status: AsyncStatus
  error: string | null
  onRetry?: () => void
  loadingLabel?: string
  /** When true, keeps showing children during a background refresh. */
  hasData?: boolean
  children: ReactNode
}

/**
 * Renders the correct UI for each state of an async request:
 * loading -> spinner, failed -> error with retry, succeeded -> content.
 * Used by every container so loading/error handling looks the same everywhere.
 */
export function AsyncView({ status, error, onRetry, loadingLabel, hasData = false, children }: AsyncViewProps) {
  if (status === 'failed' && !hasData) {
    return <ErrorState message={error ?? 'Unknown error'} onRetry={onRetry} />
  }
  if ((status === 'idle' || status === 'loading') && !hasData) {
    return <Spinner label={loadingLabel} />
  }
  return <>{children}</>
}
