import { Link } from 'react-router-dom'
import { useAppSelector } from '@/app/hooks'
import { selectAlertThreshold } from '@/features/settings'
import { AsyncView, Card } from '@/shared/ui'
import { AnalysisResult } from '../components/AnalysisResult'
import { useAnalysis } from '../hooks/useAnalyses'

export function AnalysisDetailsContainer({ id }: { id: string }) {
  const { analysis, status, error, reload } = useAnalysis(id)
  const alertThreshold = useAppSelector(selectAlertThreshold)

  return (
    <Card title="Analysis report" actions={<Link className="link" to="/history">← Back to history</Link>}>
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
