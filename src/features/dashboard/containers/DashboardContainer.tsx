import { AsyncView, Button, PageHeader } from '@/shared/ui'
import { DashboardView } from '../components/DashboardView'
import { useDashboardStats } from '../hooks/useDashboardStats'

export function DashboardContainer() {
  const { stats, status, error, refreshing, refresh } = useDashboardStats()

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Credibility analytics across all analyzed news"
        actions={
          <Button variant="secondary" onClick={refresh} isLoading={refreshing}>
            Refresh
          </Button>
        }
      />
      {status === 'failed' && stats && (
        <p className="alert alert--error" role="alert">
          Refresh failed: {error}. Showing the last loaded data.
        </p>
      )}
      <AsyncView status={status} error={error} onRetry={refresh} hasData={Boolean(stats)} loadingLabel="Loading statistics…">
        {stats && <DashboardView stats={stats} />}
      </AsyncView>
    </>
  )
}
