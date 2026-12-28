import { useCallback, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import {
  fetchUserActivity,
  fetchUserById,
  fetchUsers,
  selectActivity,
  selectDetailsRequest,
  selectListRequest,
  selectUpdateRequest,
  selectUserById,
  selectUsersList,
  updateReset,
  updateUser,
} from '../model/usersSlice'
import type { UsersQuery, UserUpdate } from '../types'

/**
 * Loads the users list for the filters taken from the URL.
 * When the filters change, the previous request is aborted (switchMap-like behaviour).
 */
export function useUsersList({ search, role, status: userStatus }: UsersQuery) {
  const dispatch = useAppDispatch()
  const users = useAppSelector(selectUsersList)
  const { status, error } = useAppSelector(selectListRequest)

  const load = useCallback(() => dispatch(fetchUsers({ search, role, status: userStatus })), [dispatch, search, role, userStatus])

  useEffect(() => {
    const request = load()
    return () => request.abort()
  }, [load])

  return { users, status, error, reload: load }
}

/**
 * Loads the user whose id comes from the URL (/admin/users/:userId).
 * Opening another user aborts the request for the previous one.
 */
export function useManagedUser(userId: string) {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => selectUserById(state, userId))
  const details = useAppSelector(selectDetailsRequest)

  const load = useCallback(() => dispatch(fetchUserById(userId)), [dispatch, userId])

  useEffect(() => {
    const request = load()
    return () => request.abort()
  }, [load])

  // the request state is only meaningful if it belongs to THIS user
  const own = details.userId === userId
  return {
    user,
    status: user ? 'succeeded' : own ? details.status : 'loading',
    error: own ? details.error : null,
    notFound: own && details.notFound,
    reload: load,
  } as const
}

export function useUserActivity(userId: string) {
  const dispatch = useAppDispatch()
  const activity = useAppSelector(selectActivity)

  const load = useCallback(() => dispatch(fetchUserActivity(userId)), [dispatch, userId])

  useEffect(() => {
    const request = load()
    return () => request.abort()
  }, [load])

  const own = activity.userId === userId
  return {
    items: own ? activity.items : [],
    status: own ? activity.status : 'loading',
    error: own ? activity.error : null,
    reload: load,
  } as const
}

export function useUpdateUser() {
  const dispatch = useAppDispatch()
  const { status, error } = useAppSelector(selectUpdateRequest)
  const save = useCallback((id: string, changes: UserUpdate) => dispatch(updateUser({ id, changes })), [dispatch])
  const reset = useCallback(() => dispatch(updateReset()), [dispatch])
  return { save, reset, status, error }
}
