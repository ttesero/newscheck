import { Button } from '@/shared/ui'
import type { SettingsState, Theme } from '../model/settingsSlice'

interface SettingsFormProps {
  settings: SettingsState
  showDeveloperOptions: boolean
  onThemeChange: (theme: Theme) => void
  onThresholdChange: (value: number) => void
  onToggleNotify: () => void
  onToggleSimulateErrors: () => void
  onReset: () => void
}

export function SettingsForm({
  settings,
  showDeveloperOptions,
  onThemeChange,
  onThresholdChange,
  onToggleNotify,
  onToggleSimulateErrors,
  onReset,
}: SettingsFormProps) {
  return (
    <div className="settings">
      <fieldset className="settings__group">
        <legend>Appearance</legend>
        <div className="segmented" role="radiogroup" aria-label="Theme">
          {(['light', 'dark'] as const).map((theme) => (
            <button
              key={theme}
              type="button"
              role="radio"
              aria-checked={settings.theme === theme}
              className={`segmented__option ${settings.theme === theme ? 'is-active' : ''}`}
              onClick={() => onThemeChange(theme)}
            >
              {theme === 'light' ? 'Light' : 'Dark'}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="settings__group">
        <legend>Notifications</legend>
        <label className="switch">
          <input type="checkbox" checked={settings.notifyOnComplete} onChange={onToggleNotify} />
          <span>Notify me when an analysis is completed</span>
        </label>
        <label className="range" htmlFor="threshold">
          <span>
            Low-credibility alert threshold: <strong>{settings.alertThreshold}</strong>
          </span>
          <input
            id="threshold"
            type="range"
            min={0}
            max={100}
            step={5}
            value={settings.alertThreshold}
            onChange={(e) => onThresholdChange(Number(e.target.value))}
          />
          <span className="muted small">Results scoring below this value raise a warning.</span>
        </label>
      </fieldset>

      {showDeveloperOptions && (
        <fieldset className="settings__group">
          <legend>Developer (admin only)</legend>
          <label className="switch">
            <input type="checkbox" checked={settings.simulateApiErrors} onChange={onToggleSimulateErrors} />
            <span>Simulate API failures (503) to test error states</span>
          </label>
        </fieldset>
      )}

      <div>
        <Button variant="ghost" onClick={onReset}>
          Reset to defaults
        </Button>
      </div>
    </div>
  )
}
