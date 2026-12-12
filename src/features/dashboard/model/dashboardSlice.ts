import { createSlice } from '@reduxjs/toolkit'
import { createAppAsyncThunk } from '@/app/hooks'
import { getErrorMessage, type AsyncStatus } from '@/shared/lib/async'
import { statsApi } from '../api/statsApi'
import type { DashboardStats } from '../types'

export interface DashboardState {
  stats: DashboardStats | null
  status: AsyncStatus
  error: string | null
  /** true while a background refresh is running and old data is still shown */
  refreshing: boolean
}

const initialState: DashboardState = { stats: null, status: 'idle', error: null, refreshing: false }

export const fetchStats = createAppAsyncThunk(
  'dashboard/fetchStats',
  async (_: void, { rejectWithValue }) => {
    try {
      return await statsApi.getStats()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not load statistics'))
    }
  },
  {
    condition: (_, { getState }) => {
      const { status, refreshing } = getState().dashboard
      return status !== 'loading' && !refreshing
    },
  },
)

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStats.pending, (state) => {
        if (state.stats) state.refreshing = true
        else state.status = 'loading'
        state.error = null
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.refreshing = false
        state.stats = action.payload
      })
      .addCase(fetchStats.rejected, (state, action) => {
        state.status = 'failed'
        state.refreshing = false
        state.error = action.payload ?? 'Could not load statistics'
      })
  },
  selectors: {
    selectDashboard: (state) => state,
    selectStatsLoaded: (state) => state.stats !== null,
  },
})

export const { selectDashboard, selectStatsLoaded } = dashboardSlice.selectors
export const dashboardReducer = dashboardSlice.reducer
