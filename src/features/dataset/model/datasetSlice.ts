import { createSlice } from '@reduxjs/toolkit'
import { createAppAsyncThunk } from '@/app/hooks'
import { getErrorMessage, type AsyncStatus } from '@/shared/lib/async'
import { datasetApi } from '../api/datasetApi'
import type { DatasetRecord } from '../types'

export interface DatasetState {
  records: DatasetRecord[]
  status: AsyncStatus
  error: string | null
  loadedAt: string | null
}

const initialState: DatasetState = { records: [], status: 'idle', error: null, loadedAt: null }

export const fetchDataset = createAppAsyncThunk(
  'dataset/fetch',
  async (_: void, { rejectWithValue }) => {
    try {
      return await datasetApi.getAll()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not load the dataset'))
    }
  },
  {
    // load the 5,000 records only once; retry is allowed after a failure
    condition: (_, { getState }) => {
      const { status } = getState().dataset
      return status === 'idle' || status === 'failed'
    },
  },
)

const datasetSlice = createSlice({
  name: 'dataset',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDataset.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchDataset.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.records = action.payload
        state.loadedAt = new Date().toISOString()
      })
      .addCase(fetchDataset.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load the dataset'
      })
  },
  selectors: {
    selectDataset: (state) => state,
  },
})

export const { selectDataset } = datasetSlice.selectors
export const datasetReducer = datasetSlice.reducer
