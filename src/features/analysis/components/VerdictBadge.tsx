import { VERDICT_META } from '../lib/verdict'
import type { Verdict } from '../types'

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return <span className={`verdict verdict--${verdict}`}>{VERDICT_META[verdict].label}</span>
}
