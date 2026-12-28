import { createEntityAdapter, createSelector, createSlice } from '@reduxjs/toolkit'
import { createAppAsyncThunk } from '@/app/hooks'
import type { RootState } from '@/app/store'
import { ApiError } from '@/core/api/httpClient'
import type { Analysis } from '@/features/analysis'
import { getErrorMessage, type AsyncStatus } from '@/shared/lib/async'
import { usersApi } from '../api/usersApi'
import type { ManagedUser, UsersQuery, UserUpdate } from '../types'

/** Normalized cache of user accounts: { ids: [], entities: { [id]: user } }. */
const usersAdapter = createEntityAdapter<ManagedUser>({
  sortComparer: (a, b) => a.name.localeCompare(b.name),
})

interface RequestState {
  status: AsyncStatus
  error: string | null
}

export interface UsersState extends ReturnType<typeof usersAdapter.getInitialState> {
  /** ids of the current (filtered) list, in server order */
  listIds: string[]
  list: RequestState & { requestId: string | null }
  /** the user opened at /admin/users/:userId */
  details: RequestState & { userId: string | null; notFound: boolean }
  activity: RequestState & { userId: string | null; items: Analysis[] }
  update: RequestState
}

const initialState: UsersState = usersAdapter.getInitialState({
  listIds: [],
  list: { status: 'idle', error: null, requestId: null },
  details: { status: 'idle', error: null, userId: null, notFound: false },
  activity: { status: 'idle', error: null, userId: null, items: [] },
  update: { status: 'idle', error: null },
})

// ---- Thunks -----------------------------------------------------------------

export const fetchUsers = createAppAsyncThunk('users/fetchList', async (query: UsersQuery, { rejectWithValue, signal }) => {
  try {
    return await usersApi.list(query, signal)
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Could not load users'))
  }
})

/** Loads the user whose id is in the URL. Skipped when the user is already cached (no duplicate request). */
export const fetchUserById = createAppAsyncThunk(
  'users/fetchById',
  async (id: string, { rejectWithValue, signal }) => {
    try {
      return await usersApi.getById(id, signal)
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return rejectWithValue('NOT_FOUND')
      return rejectWithValue(getErrorMessage(error, 'Could not load the user'))
    }
  },
  {
    condition: (id, { getState }) => !getState().users.entities[id],
  },
)

export const fetchUserActivity = createAppAsyncThunk('users/fetchActivity', async (id: string, { rejectWithValue, signal }) => {
  try {
    return await usersApi.activity(id, signal)
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Could not load activity'))
  }
})

export const updateUser = createAppAsyncThunk(
  'users/update',
  async ({ id, changes }: { id: string; changes: UserUpdate }, { rejectWithValue }) => {
    try {
      return await usersApi.update(id, changes)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not save changes'))
    }
  },
  {
    // a double click must not send the same change twice
    condition: (_, { getState }) => getState().users.update.status !== 'loading',
  },
)

// ---- Slice ------------------------------------------------------------------

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    updateReset(state) {
      state.update = { status: 'idle', error: null }
    },
  },
  extraReducers: (builder) => {
    builder
      // list: only the LATEST request may write (filters can change faster than the server answers)
      .addCase(fetchUsers.pending, (state, action) => {
        state.list.status = 'loading'
        state.list.error = null
        state.list.requestId = action.meta.requestId
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        if (state.list.requestId !== action.meta.requestId) return
        state.list.status = 'succeeded'
        usersAdapter.upsertMany(state, action.payload)
        state.listIds = action.payload.map((u) => u.id)
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        if (state.list.requestId !== action.meta.requestId || action.meta.aborted) return
        state.list.status = 'failed'
        state.list.error = action.payload ?? 'Could not load users'
      })
      // details
      .addCase(fetchUserById.pending, (state, action) => {
        state.details = { status: 'loading', error: null, userId: action.meta.arg, notFound: false }
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        if (state.details.userId !== action.meta.arg) return
        state.details.status = 'succeeded'
        usersAdapter.upsertOne(state, action.payload)
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        // ignore answers for a user we already navigated away from
        if (state.details.userId !== action.meta.arg || action.meta.aborted) return
        state.details.status = 'failed'
        state.details.notFound = action.payload === 'NOT_FOUND'
        state.details.error = action.payload === 'NOT_FOUND' ? 'User not found' : (action.payload ?? 'Could not load the user')
      })
      // activity
      .addCase(fetchUserActivity.pending, (state, action) => {
        state.activity = { status: 'loading', error: null, userId: action.meta.arg, items: [] }
      })
      .addCase(fetchUserActivity.fulfilled, (state, action) => {
        if (state.activity.userId !== action.meta.arg) return
        state.activity.status = 'succeeded'
        state.activity.items = action.payload
      })
      .addCase(fetchUserActivity.rejected, (state, action) => {
        if (state.activity.userId !== action.meta.arg || action.meta.aborted) return
        state.activity.status = 'failed'
        state.activity.error = action.payload ?? 'Could not load activity'
      })
      // update
      .addCase(updateUser.pending, (state) => {
        state.update = { status: 'loading', error: null }
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.update = { status: 'succeeded', error: null }
        usersAdapter.upsertOne(state, action.payload)
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.update = { status: 'failed', error: action.payload ?? 'Could not save changes' }
      })
  },
})

export const { updateReset } = usersSlice.actions
export const usersReducer = usersSlice.reducer

// ---- Selectors ----------------------------------------------------------------

const adapterSelectors = usersAdapter.getSelectors((state: RootState) => state.users)
export const selectUserById = adapterSelectors.selectById
export const selectListRequest = (state: RootState) => state.users.list
export const selectDetailsRequest = (state: RootState) => state.users.details
export const selectActivity = (state: RootState) => state.users.activity
export const selectUpdateRequest = (state: RootState) => state.users.update

/** Users of the current list in server order. createSelector returns the same array until ids or entities change. */
export const selectUsersList = createSelector(
  [(state: RootState) => state.users.listIds, (state: RootState) => state.users.entities],
  (ids, entities) => ids.map((id) => entities[id]).filter((u): u is ManagedUser => Boolean(u)),
)
