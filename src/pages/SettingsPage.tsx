import { SettingsContainer } from '@/features/settings'
import { useDocumentTitle } from '@/shared/hooks'

export default function SettingsPage() {
  useDocumentTitle('Settings')
  return <SettingsContainer />
}
