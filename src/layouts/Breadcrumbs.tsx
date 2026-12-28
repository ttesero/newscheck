import type { ReactNode } from 'react'
import { Link, useMatches, type UIMatch } from 'react-router-dom'
import { navMemory } from '@/shared/lib/navMemory'

/** Routes describe their breadcrumb in `handle` (see app/router.tsx). */
export interface RouteHandle {
  crumb?: string | ((match: UIMatch) => ReactNode)
}

/**
 * Built from the matched nested routes: /admin/users/u4/activity →
 * Administration › Users › Madina Seitkali › Activity.
 * Links keep the last filters of list pages (navMemory).
 */
export function Breadcrumbs() {
  const matches = useMatches() as UIMatch<unknown, RouteHandle | undefined>[]
  const crumbs = matches.filter((m) => m.handle?.crumb)
  if (crumbs.length === 0) return <div />

  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol>
        {crumbs.map((match, i) => {
          const crumb = match.handle!.crumb!
          const label = typeof crumb === 'function' ? crumb(match) : crumb
          const isLast = i === crumbs.length - 1
          return (
            <li key={match.id}>
              {isLast ? <span aria-current="page">{label}</span> : <Link to={navMemory.withSearch(match.pathname)}>{label}</Link>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
