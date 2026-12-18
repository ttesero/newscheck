import { AnalyzeContainer } from '@/features/analysis'
import { useDocumentTitle } from '@/shared/hooks'
import { PageHeader } from '@/shared/ui'

export default function AnalyzePage() {
  useDocumentTitle('Analyze news')
  return (
    <>
      <PageHeader title="Analyze news" description="Get a credibility score for text, image and video content" />
      <AnalyzeContainer />
    </>
  )
}
