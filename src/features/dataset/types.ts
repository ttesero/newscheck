import type { Verdict } from '@/features/analysis'

export type Category = 'Politics' | 'Health' | 'Economy' | 'Society' | 'Science' | 'Sport'
export type Language = 'kk' | 'ru' | 'en'

/** One news item of the evaluation dataset with per-modality credibility scores. */
export interface DatasetRecord {
  id: string
  title: string
  source: string
  category: Category
  language: Language
  publishedAt: string
  textScore: number
  /** null when the news item has no image */
  imageScore: number | null
  /** null when the news item has no video */
  videoScore: number | null
  overallScore: number
  verdict: Verdict
}

export type SortKey = 'title' | 'source' | 'publishedAt' | 'textScore' | 'imageScore' | 'videoScore' | 'overallScore'
export type SortDirection = 'asc' | 'desc'

export interface SortState {
  key: SortKey
  direction: SortDirection
}

export const DEFAULT_SORT: SortState = { key: 'publishedAt', direction: 'desc' }

export const COLUMNS: Array<{ key: SortKey; label: string; numeric?: boolean }> = [
  { key: 'title', label: 'Headline' },
  { key: 'source', label: 'Source' },
  { key: 'publishedAt', label: 'Date' },
  { key: 'textScore', label: 'Text', numeric: true },
  { key: 'imageScore', label: 'Image', numeric: true },
  { key: 'videoScore', label: 'Video', numeric: true },
  { key: 'overallScore', label: 'Overall', numeric: true },
]
