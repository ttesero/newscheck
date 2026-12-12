import { isValidUrl } from '@/shared/lib/format'
import type { AnalysisRequest } from '../types'

export type AnalysisFormValues = Required<AnalysisRequest>
export type AnalysisFormErrors = Partial<Record<keyof AnalysisFormValues, string>>

/** Pure validation rules — no React, easy to unit-test (Assignment 5). */
export function validateAnalysisRequest(values: AnalysisFormValues): AnalysisFormErrors {
  const errors: AnalysisFormErrors = {}
  if (values.title.trim().length < 5) errors.title = 'Title must be at least 5 characters'
  if (values.text.trim().length < 30) errors.text = 'Paste at least 30 characters of the news text'
  ;(['sourceUrl', 'imageUrl', 'videoUrl'] as const).forEach((key) => {
    if (values[key] && !isValidUrl(values[key])) errors[key] = 'Enter a valid http(s) URL'
  })
  return errors
}
