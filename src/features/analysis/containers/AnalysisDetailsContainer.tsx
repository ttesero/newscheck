import { Link, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/app/hooks'
import { selectAlertThreshold } from '@/features/settings'
import { navMemory } from '@/shared/lib/navMemory'
import { AsyncView, Card } from '@/shared/ui'
import { AnalysisResult } from '../components/AnalysisResult'
import { useAnalysis } from '../hooks/useAnalyses'

export function AnalysisDetailsContainer({ id }: { id: string }) {
  const { analysis, status, error, reload } = useAnalysis(id)
  const alertThreshold = useAppSelector(selectAlertThreshold)
  const location = useLocation()
  // go back to where the user came from (filtered history, a user's activity tab…), not just to /history
  const from = (location.state as { from?: string } | null)?.from
  const backTo = from ?? navMemory.withSearch('/history')
  const backLabel = from?.startsWith('/admin') ? '← Back to user' : '← Back to history'

  return (
    <Card title="Analysis report" actions={<Link className="link" to={backTo}>{backLabel}</Link>}>
      <AsyncView status={status} error={error} onRetry={reload} hasData={Boolean(analysis)}>
        {analysis && (
          <>
            <AnalysisResult analysis={analysis} alertThreshold={alertThreshold} />
            <h4 className="section-title">Submitted text</h4>
            <blockquote className="quote">{analysis.text}</blockquote>
          </>
        )}
      </AsyncView>
    </Card>
  )
}
