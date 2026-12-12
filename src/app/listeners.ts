import { createListenerMiddleware } from '@reduxjs/toolkit'
import { config } from '@/core/config'
import { isBelowThreshold, submitAnalysis } from '@/features/analysis'
import { login } from '@/features/auth'
import { fetchStats, selectStatsLoaded } from '@/features/dashboard'
import { notificationAdded } from '@/features/notifications'
import { isSettingsAction, selectSettings } from '@/features/settings'
import type { AppDispatch, RootState } from './store'

/**
 * Cross-feature communication lives HERE, in the app layer.
 * Features never import each other's slices to react to events — e.g. the
 * analysis feature does not know that notifications or the dashboard exist.
 * Each feature emits actions; these listeners connect them.
 */
export const listenerMiddleware = createListenerMiddleware()
const startAppListening = listenerMiddleware.startListening.withTypes<RootState, AppDispatch>()

// 1. Analysis finished -> notify the user and refresh dashboard statistics
startAppListening({
  actionCreator: submitAnalysis.fulfilled,
  effect: (action, api) => {
    const analysis = action.payload
    const { notifyOnComplete, alertThreshold } = selectSettings(api.getState())
    const link = `/analyses/${analysis.id}`

    if (notifyOnComplete) {
      api.dispatch(
        notificationAdded({
          type: 'success',
          title: 'Analysis completed',
          message: `“${analysis.title}” scored ${analysis.overallScore}/100`,
          link,
        }),
      )
    }

    if (isBelowThreshold(analysis.overallScore, alertThreshold)) {
      api.dispatch(
        notificationAdded({
          type: 'warning',
          title: 'Low credibility detected',
          message: `Score ${analysis.overallScore} is below your threshold of ${alertThreshold}`,
          link,
        }),
      )
    }

    // keep the dashboard in sync only if it has already been opened
    if (selectStatsLoaded(api.getState())) {
      api.dispatch(fetchStats())
    }
  },
})

// 2. Analysis failed -> error notification
startAppListening({
  actionCreator: submitAnalysis.rejected,
  effect: (action, api) => {
    if (action.meta.condition) return // request was skipped, not failed
    api.dispatch(
      notificationAdded({
        type: 'error',
        title: 'Analysis failed',
        message: action.payload ?? 'Unknown error',
      }),
    )
  },
})

// 3. Successful login -> welcome message
startAppListening({
  actionCreator: login.fulfilled,
  effect: (action, api) => {
    api.dispatch(
      notificationAdded({ type: 'info', title: `Welcome, ${action.payload.name}`, message: 'You are signed in.' }),
    )
  },
})

// 4. Any settings change -> persist to localStorage
startAppListening({
  predicate: (action) => isSettingsAction(action),
  effect: (_, api) => {
    localStorage.setItem(config.storageKeys.settings, JSON.stringify(selectSettings(api.getState())))
  },
})
