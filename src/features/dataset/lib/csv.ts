import type { DatasetRecord } from '../types'

const HEADER = ['id', 'title', 'source', 'category', 'language', 'publishedAt', 'textScore', 'imageScore', 'videoScore', 'overallScore', 'verdict'] as const

const escape = (value: unknown) => {
  const text = value === null || value === undefined ? '' : String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** Pure function: records -> CSV text. */
export function toCsv(records: DatasetRecord[]): string {
  const lines = records.map((r) => HEADER.map((key) => escape(r[key])).join(','))
  return [HEADER.join(','), ...lines].join('\n')
}

/** Starts a browser download of the given records as a .csv file. */
export function downloadCsv(records: DatasetRecord[], filename = 'newscheck-dataset.csv') {
  const blob = new Blob([toCsv(records)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
