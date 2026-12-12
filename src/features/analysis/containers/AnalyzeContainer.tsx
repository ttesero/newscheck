import { useEffect } from 'react'
import { useAppSelector } from '@/app/hooks'
import { selectAlertThreshold } from '@/features/settings'
import { Button, Card, EmptyState, ErrorState, Spinner } from '@/shared/ui'
import { AnalysisForm } from '../components/AnalysisForm'
import { AnalysisResult } from '../components/AnalysisResult'
import { useAnalysisSubmit } from '../hooks/useAnalyses'

/** Container: submit form on the left, live result on the right. */
export function AnalyzeContainer() {
  const { submit, reset, status, error, result } = useAnalysisSubmit()
  const alertThreshold = useAppSelector(selectAlertThreshold)

  // start with a clean result panel every time the page is opened
  useEffect(() => {
    reset()
  }, [reset])

  return (
    <div className="split">
      <Card title="Submit news" subtitle="Text is required; image and video are optional modalities">
        <AnalysisForm isSubmitting={status === 'loading'} onSubmit={submit} />
      </Card>

      <Card title="Result" subtitle="Multimodal credibility assessment">
        {status === 'idle' && (
          <EmptyState
            title="No analysis yet"
            description="Submit a news item to see its credibility score for each modality."
          />
        )}
        {status === 'loading' && <Spinner label="Analyzing text, image and video…" />}
        {status === 'failed' && <ErrorState message={error ?? 'Analysis failed'} />}
        {status === 'succeeded' && result && (
          <>
            <AnalysisResult analysis={result} alertThreshold={alertThreshold} />
            <div className="form-actions">
              <Button variant="secondary" onClick={reset}>
                New analysis
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
