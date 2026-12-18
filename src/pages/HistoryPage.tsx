import { HistoryContainer } from '@/features/history'
import { useDocumentTitle } from '@/shared/hooks'
import { PageHeader } from '@/shared/ui'

export default function HistoryPage() {
  useDocumentTitle('History')
  return (
    <>
      <PageHeader title="History" description="All previously analyzed news" />
      <HistoryContainer />
    </>
  )
}
