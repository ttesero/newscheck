import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { config } from '@/core/config'

export type Theme = 'light' | 'dark'

export interface SettingsState {
  theme: Theme
  /** Analyses scoring below this value trigger a warning notification */
  alertThreshold: number
  notifyOnComplete: boolean
  /** Dev option: makes the mock API return 503 for analyses and stats */
  simulateApiErrors: boolean
}

export const defaultSettings: SettingsState = {
  theme: 'light',
  alertThreshold: 45,
  notifyOnComplete: true,
  simulateApiErrors: false,
}

function loadSettings(): SettingsState {
  try {
    const raw = localStorage.getItem(config.storageKeys.settings)
    return raw ? { ...defaultSettings, ...(JSON.parse(raw) as Partial<SettingsState>) } : defaultSettings
  } catch {
    return defaultSettings
  }
}

const settingsSlice = createSlice({
  name: 'settings',
  initialState: loadSettings,
  reducers: {
    themeChanged(state, action: PayloadAction<Theme>) {
      state.theme = action.payload
    },
    alertThresholdChanged(state, action: PayloadAction<number>) {
      state.alertThreshold = Math.min(100, Math.max(0, Math.round(action.payload)))
    },
    notifyOnCompleteToggled(state) {
      state.notifyOnComplete = !state.notifyOnComplete
    },
    simulateApiErrorsToggled(state) {
      state.simulateApiErrors = !state.simulateApiErrors
    },
    settingsReset: () => defaultSettings,
  },
  selectors: {
    selectSettings: (state) => state,
    selectTheme: (state) => state.theme,
    selectAlertThreshold: (state) => state.alertThreshold,
    selectNotifyOnComplete: (state) => state.notifyOnComplete,
  },
})

export const {
  themeChanged,
  alertThresholdChanged,
  notifyOnCompleteToggled,
  simulateApiErrorsToggled,
  settingsReset,
} = settingsSlice.actions
export const { selectSettings, selectTheme, selectAlertThreshold, selectNotifyOnComplete } = settingsSlice.selectors
export const settingsReducer = settingsSlice.reducer

/** Used by the listener middleware to know which actions should be persisted. */
export const isSettingsAction = (action: { type: string }) => action.type.startsWith(`${settingsSlice.name}/`)
