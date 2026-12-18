import { ProfileContainer } from '@/features/auth'
import { useDocumentTitle } from '@/shared/hooks'

export default function ProfilePage() {
  useDocumentTitle('Profile')
  return <ProfileContainer />
}
