import type { Modality, Verdict } from '../types'

/** Pure business rules for presenting credibility results. Easy to unit-test. */

export const VERDICT_META: Record<Verdict, { label: string; description: string }> = {
  credible: { label: 'Credible', description: 'No significant manipulation signals detected' },
  questionable: { label: 'Questionable', description: 'Some signals need manual verification' },
  fake: { label: 'Likely fake', description: 'Strong signals of misinformation or manipulation' },
}

export const MODALITY_LABELS: Record<Modality, string> = {
  text: 'Text',
  image: 'Image',
  video: 'Video',
}

export const VERDICTS: Verdict[] = ['credible', 'questionable', 'fake']

export function scoreTone(score: number): Verdict {
  if (score >= 70) return 'credible'
  if (score >= 45) return 'questionable'
  return 'fake'
}

export const isBelowThreshold = (score: number, threshold: number) => score < threshold
