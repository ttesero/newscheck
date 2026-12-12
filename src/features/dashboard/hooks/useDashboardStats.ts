import { useCallback, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { fetchStats, selectDashboard } from '../model/dashboardSlice'

/** Loads dashboard statistics once and exposes a manual refresh. */
export function useDashboardStats() {
  const dispatch = useAppDispatch()
  const { stats, status, error, refreshing } = useAppSelector(selectDashboard)

  const refresh = useCallback(() => dispatch(fetchStats()), [dispatch])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { stats, status, error, refreshing, refresh }
}
