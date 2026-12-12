/** Public API of the settings feature. */
export { SettingsContainer } from './containers/SettingsContainer'
export { ThemeSync } from './containers/ThemeSync'
export {
  isSettingsAction,
  selectAlertThreshold,
  selectNotifyOnComplete,
  selectSettings,
  settingsReducer,
} from './model/settingsSlice'
export type { SettingsState, Theme } from './model/settingsSlice'
