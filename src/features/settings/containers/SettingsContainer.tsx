import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { useAuth } from '@/features/auth'
import { Card } from '@/shared/ui'
import { SettingsForm } from '../components/SettingsForm'
import {
  alertThresholdChanged,
  notifyOnCompleteToggled,
  selectSettings,
  settingsReset,
  simulateApiErrorsToggled,
  themeChanged,
} from '../model/settingsSlice'

export function SettingsContainer() {
  const dispatch = useAppDispatch()
  const settings = useAppSelector(selectSettings)
  const { can } = useAuth()

  return (
    <Card title="Settings" subtitle="Saved automatically in this browser">
      <SettingsForm
        settings={settings}
        showDeveloperOptions={can('settings:developer')}
        onThemeChange={(theme) => dispatch(themeChanged(theme))}
        onThresholdChange={(value) => dispatch(alertThresholdChanged(value))}
        onToggleNotify={() => dispatch(notifyOnCompleteToggled())}
        onToggleSimulateErrors={() => dispatch(simulateApiErrorsToggled())}
        onReset={() => dispatch(settingsReset())}
      />
    </Card>
  )
}
