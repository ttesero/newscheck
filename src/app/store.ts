import { combineReducers, configureStore, type UnknownAction } from '@reduxjs/toolkit'
import { analysisReducer } from '@/features/analysis'
import { authReducer, logout } from '@/features/auth'
import { dashboardReducer } from '@/features/dashboard'
import { notificationsReducer } from '@/features/notifications'
import { settingsReducer } from '@/features/settings'
import { listenerMiddleware } from './listeners'

/**
 * The store is the ONLY place that knows about every feature.
 * Each feature owns its slice; the app layer just composes them.
 */
const appReducer = combineReducers({
  auth: authReducer,
  analysis: analysisReducer,
  dashboard: dashboardReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
})

type AppState = ReturnType<typeof appReducer>

/** On logout, wipe all user data but keep auth (already reset) and local settings. */
const rootReducer = (state: AppState | undefined, action: UnknownAction): AppState => {
  if (logout.fulfilled.match(action) && state) {
    return appReducer({ auth: state.auth, settings: state.settings }, action)
  }
  return appReducer(state, action)
}

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listenerMiddleware.middleware),
  devTools: import.meta.env.DEV,
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
