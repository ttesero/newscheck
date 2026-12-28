import { UserDetailsLayout } from '@/features/users'

/** /admin/users/:userId — layout route; its tabs are nested routes rendered in <Outlet />. */
export default function AdminUserPage() {
  return <UserDetailsLayout />
}
