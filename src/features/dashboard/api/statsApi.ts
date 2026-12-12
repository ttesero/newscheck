import { httpClient } from '@/core/api/httpClient'
import type { DashboardStats } from '../types'

export const statsApi = {
  getStats: () => httpClient.get<DashboardStats>('/stats'),
}
