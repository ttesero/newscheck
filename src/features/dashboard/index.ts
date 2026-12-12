/** Public API of the dashboard feature. */
export { DashboardContainer } from './containers/DashboardContainer'
export { dashboardReducer, fetchStats, selectStatsLoaded } from './model/dashboardSlice'
export type { DashboardStats } from './types'
