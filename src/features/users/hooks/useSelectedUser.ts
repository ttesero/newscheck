import { useOutletContext } from 'react-router-dom'
import type { ManagedUser } from '../types'

export interface UserOutletContext {
  user: ManagedUser
}

/** Tabs read the user loaded by UserDetailsLayout instead of loading it again. */
export const useSelectedUser = () => useOutletContext<UserOutletContext>().user
