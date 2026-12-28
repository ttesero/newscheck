import { useAppSelector } from '@/app/hooks'
import { selectUserById } from '../model/usersSlice'

/** Breadcrumb label for /admin/users/:userId — the user's name once it is loaded. */
export function UserCrumb({ userId }: { userId: string }) {
  const user = useAppSelector((state) => selectUserById(state, userId))
  return <>{user?.name ?? userId}</>
}
