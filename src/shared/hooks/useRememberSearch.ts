import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { navMemory } from '@/shared/lib/navMemory'

/** Call on a list page to keep its filters when the user navigates away and back. */
export function useRememberSearch() {
  const { pathname, search } = useLocation()
  useEffect(() => {
    navMemory.remember(pathname, search)
  }, [pathname, search])
}
