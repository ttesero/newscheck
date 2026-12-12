import { createSlice } from '@reduxjs/toolkit'
import { createAppAsyncThunk } from '@/app/hooks'
import { tokenStorage } from '@/core/api/httpClient'
import { getErrorMessage, type AsyncStatus } from '@/shared/lib/async'
import { authApi } from '../api/authApi'
import type { LoginCredentials, ProfileUpdate, User } from '../types'

export interface AuthState {
  user: User | null
  /** true once we know whether a stored session is valid */
  sessionChecked: boolean
  loginStatus: AsyncStatus
  loginError: string | null
  profileStatus: AsyncStatus
  profileError: string | null
}

const initialState: AuthState = {
  user: null,
  sessionChecked: false,
  loginStatus: 'idle',
  loginError: null,
  profileStatus: 'idle',
  profileError: null,
}

// ---- Thunks (business logic for the feature) --------------------------------

export const login = createAppAsyncThunk('auth/login', async (credentials: LoginCredentials, { rejectWithValue }) => {
  try {
    const { user, token } = await authApi.login(credentials)
    tokenStorage.set(token)
    return user
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Login failed'))
  }
})

export const restoreSession = createAppAsyncThunk('auth/restoreSession', async (_: void, { rejectWithValue }) => {
  if (!tokenStorage.get()) return null
  try {
    return await authApi.me()
  } catch (error) {
    tokenStorage.clear()
    return rejectWithValue(getErrorMessage(error))
  }
})

export const logout = createAppAsyncThunk('auth/logout', async () => {
  tokenStorage.clear()
})

export const updateProfile = createAppAsyncThunk(
  'auth/updateProfile',
  async (patch: ProfileUpdate, { rejectWithValue }) => {
    try {
      return await authApi.updateProfile(patch)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not save profile'))
    }
  },
)

// ---- Slice ------------------------------------------------------------------

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginErrorCleared(state) {
      state.loginError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loginStatus = 'loading'
        state.loginError = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loginStatus = 'succeeded'
        state.user = action.payload
        state.sessionChecked = true
      })
      .addCase(login.rejected, (state, action) => {
        state.loginStatus = 'failed'
        state.loginError = action.payload ?? 'Login failed'
      })
      .addCase(logout.fulfilled, () => ({ ...initialState, sessionChecked: true }))
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload
        state.sessionChecked = true
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null
        state.sessionChecked = true
      })
      .addCase(updateProfile.pending, (state) => {
        state.profileStatus = 'loading'
        state.profileError = null
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profileStatus = 'succeeded'
        state.user = action.payload
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.profileStatus = 'failed'
        state.profileError = action.payload ?? 'Could not save profile'
      })
  },
  selectors: {
    selectCurrentUser: (state) => state.user,
    selectIsAuthenticated: (state) => state.user !== null,
    selectSessionChecked: (state) => state.sessionChecked,
    selectLoginStatus: (state) => state.loginStatus,
    selectLoginError: (state) => state.loginError,
    selectProfileStatus: (state) => state.profileStatus,
    selectProfileError: (state) => state.profileError,
  },
})

export const { loginErrorCleared } = authSlice.actions
export const {
  selectCurrentUser,
  selectIsAuthenticated,
  selectSessionChecked,
  selectLoginStatus,
  selectLoginError,
  selectProfileStatus,
  selectProfileError,
} = authSlice.selectors
export const authReducer = authSlice.reducer
