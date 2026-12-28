import { combineReducers, configureStore, type UnknownAction } from '@reduxjs/toolkit'
import { analysisReducer } from '@/features/analysis'
import { authReducer, logout } from '@/features/auth'
import { dashboardReducer } from '@/features/dashboard'
import { datasetReducer } from '@/features/dataset'
import { notificationsReducer } from '@/features/notifications'
import { settingsReducer } from '@/features/settings'
import { usersReducer } from '@/features/users'
import { listenerMiddleware } from './listeners'

/**
 * The store is the ONLY place that knows about every feature.
 * Each feature owns its slice; the app layer just composes them.
 */
const appReducer = combineReducers({
  auth: authReducer,
  analysis: analysisReducer,
  dashboard: dashboardReducer,
  dataset: datasetReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
  users: usersReducer,
})

type AppState = ReturnType<typeof appReducer>

/** On logout, wipe all user data but keep auth (already reset) and local settings. */
const rootReducer = (state: AppState | undefined, action: UnknownAction): AppState => {
  if (logout.fulfilled.match(action) && state) {
    return appReducer({ auth: state.auth, settings: state.settings }, action)
  }
  return appReducer(state, action)
}

/** Creates a store; tests call it with a preloaded state (e.g. a signed-in user of a given role). */
export const makeStore = (preloadedState?: Partial<AppState>) =>
  configureStore({
    reducer: rootReducer,
    preloadedState: preloadedState as AppState | undefined,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        // dev-only safety checks walk the whole state after every action;
        // skip the 5,000-record dataset so they stay fast
        immutableCheck: { ignoredPaths: ['dataset.records'] },
        serializableCheck: { ignoredPaths: ['dataset.records'] },
      }).prepend(listenerMiddleware.middleware),
    devTools: import.meta.env.DEV,
  })

export const store = makeStore()

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
