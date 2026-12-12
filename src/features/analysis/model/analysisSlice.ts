import { createEntityAdapter, createSlice } from '@reduxjs/toolkit'
import { createAppAsyncThunk } from '@/app/hooks'
import type { RootState } from '@/app/store'
import { getErrorMessage, type AsyncStatus } from '@/shared/lib/async'
import { analysisApi } from '../api/analysisApi'
import type { Analysis, AnalysisQuery, AnalysisRequest } from '../types'

/**
 * Normalized cache of analyses: { ids: [], entities: { [id]: Analysis } }.
 * Newest first, so lists render in the right order without extra sorting.
 */
const analysesAdapter = createEntityAdapter<Analysis>({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
})

interface RequestState {
  status: AsyncStatus
  error: string | null
}

export interface AnalysisState extends ReturnType<typeof analysesAdapter.getInitialState> {
  list: RequestState & { requestId: string | null }
  submit: RequestState & { lastResultId: string | null }
  details: RequestState
}

const initialState: AnalysisState = analysesAdapter.getInitialState({
  list: { status: 'idle', error: null, requestId: null },
  submit: { status: 'idle', error: null, lastResultId: null },
  details: { status: 'idle', error: null },
})

// ---- Thunks -----------------------------------------------------------------

export const submitAnalysis = createAppAsyncThunk(
  'analysis/submit',
  async (request: AnalysisRequest, { rejectWithValue }) => {
    try {
      return await analysisApi.create(request)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Analysis failed'))
    }
  },
  {
    // never send the same news twice while a request is in flight
    condition: (_, { getState }) => getState().analysis.submit.status !== 'loading',
  },
)

export const fetchAnalyses = createAppAsyncThunk(
  'analysis/fetchList',
  async (query: AnalysisQuery, { rejectWithValue, signal }) => {
    try {
      return await analysisApi.list(query, signal)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not load analyses'))
    }
  },
)

export const fetchAnalysisById = createAppAsyncThunk(
  'analysis/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      return await analysisApi.getById(id)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not load analysis'))
    }
  },
  {
    // skip the request if the analysis is already cached
    condition: (id, { getState }) => !getState().analysis.entities[id],
  },
)

// ---- Slice ------------------------------------------------------------------

const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    submitReset(state) {
      state.submit = { status: 'idle', error: null, lastResultId: null }
    },
  },
  extraReducers: (builder) => {
    builder
      // submit
      .addCase(submitAnalysis.pending, (state) => {
        state.submit.status = 'loading'
        state.submit.error = null
      })
      .addCase(submitAnalysis.fulfilled, (state, action) => {
        state.submit.status = 'succeeded'
        state.submit.lastResultId = action.payload.id
        analysesAdapter.upsertOne(state, action.payload)
      })
      .addCase(submitAnalysis.rejected, (state, action) => {
        state.submit.status = 'failed'
        state.submit.error = action.payload ?? 'Analysis failed'
      })
      // list — only the LATEST request may write to the state (prevents race conditions
      // when filters change faster than the server responds)
      .addCase(fetchAnalyses.pending, (state, action) => {
        state.list.status = 'loading'
        state.list.error = null
        state.list.requestId = action.meta.requestId
      })
      .addCase(fetchAnalyses.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return
        state.list.status = 'succeeded'
        analysesAdapter.setAll(state, action.payload)
      })
      .addCase(fetchAnalyses.rejected, (state, action) => {
        if (state.list.requestId !== action.meta.requestId || action.meta.aborted) return
        state.list.status = 'failed'
        state.list.error = action.payload ?? 'Could not load analyses'
      })
      // details
      .addCase(fetchAnalysisById.pending, (state) => {
        state.details = { status: 'loading', error: null }
      })
      .addCase(fetchAnalysisById.fulfilled, (state, action) => {
        state.details = { status: 'succeeded', error: null }
        analysesAdapter.upsertOne(state, action.payload)
      })
      .addCase(fetchAnalysisById.rejected, (state, action) => {
        state.details = { status: 'failed', error: action.payload ?? 'Could not load analysis' }
      })
  },
})

export const { submitReset } = analysisSlice.actions
export const analysisReducer = analysisSlice.reducer

// ---- Selectors ----------------------------------------------------------------

export const {
  selectAll: selectAllAnalyses,
  selectById: selectAnalysisById,
  selectTotal: selectAnalysesCount,
} = analysesAdapter.getSelectors((state: RootState) => state.analysis)

export const selectListRequest = (state: RootState) => state.analysis.list
export const selectSubmitRequest = (state: RootState) => state.analysis.submit
export const selectDetailsRequest = (state: RootState) => state.analysis.details
export const selectLastResult = (state: RootState) => {
  const id = state.analysis.submit.lastResultId
  return id ? state.analysis.entities[id] : undefined
}
