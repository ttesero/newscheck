import { UsersListContainer } from '@/features/users'
import { useDocumentTitle } from '@/shared/hooks'

export default function AdminUsersPage() {
  useDocumentTitle('Users')
  return <UsersListContainer />
}
