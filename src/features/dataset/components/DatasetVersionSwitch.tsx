export type DatasetVersion = 'baseline' | 'optimized'

interface DatasetVersionSwitchProps {
  value: DatasetVersion
  onChange: (value: DatasetVersion) => void
}

const OPTIONS: Array<{ value: DatasetVersion; label: string }> = [
  { value: 'baseline', label: 'Baseline (slow)' },
  { value: 'optimized', label: 'Optimized' },
]

/** Switch between the two implementations to compare them live. */
export function DatasetVersionSwitch({ value, onChange }: DatasetVersionSwitchProps) {
  return (
    <div className="segmented" role="radiogroup" aria-label="Implementation">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={`segmented__option ${value === o.value ? 'is-active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
