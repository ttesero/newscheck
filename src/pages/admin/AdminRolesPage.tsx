import { PermissionMatrix } from '@/features/auth'
import { useDocumentTitle } from '@/shared/hooks'
import { Card } from '@/shared/ui'

export default function AdminRolesPage() {
  useDocumentTitle('Roles & permissions')
  return (
    <Card title="Roles & permissions" subtitle="Generated from ROLE_PERMISSIONS — the same table the guards and the API use">
      <PermissionMatrix />
    </Card>
  )
}
