import { DashboardContainer } from '@/features/dashboard'
import { useDocumentTitle } from '@/shared/hooks'

export default function DashboardPage() {
  useDocumentTitle('Dashboard')
  return <DashboardContainer />
}
