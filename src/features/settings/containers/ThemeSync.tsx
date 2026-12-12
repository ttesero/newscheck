import { useEffect } from 'react'
import { useAppSelector } from '@/app/hooks'
import { selectTheme } from '../model/settingsSlice'

/** Applies the selected theme to <html data-theme="…">; CSS variables do the rest. */
export function ThemeSync() {
  const theme = useAppSelector(selectTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return null
}
