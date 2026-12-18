import { useParams } from 'react-router-dom'
import { AnalysisDetailsContainer } from '@/features/analysis'
import { useDocumentTitle } from '@/shared/hooks'

export default function AnalysisDetailsPage() {
  const { id = '' } = useParams()
  useDocumentTitle('Analysis report')
  return <AnalysisDetailsContainer key={id} id={id} />
}
