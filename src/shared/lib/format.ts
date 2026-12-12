const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const shortDateFormatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' })

export const formatDateTime = (iso: string) => dateTimeFormatter.format(new Date(iso))
export const formatShortDate = (iso: string) => shortDateFormatter.format(new Date(iso))

export function formatRelativeTime(iso: string, now: number = Date.now()): string {
  const diffSec = Math.round((now - new Date(iso).getTime()) / 1000)
  if (diffSec < 60) return 'just now'
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} min ago`
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} h ago`
  return formatShortDate(iso)
}

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export const isValidUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}
