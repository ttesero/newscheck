import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAnalysesList, VERDICTS, type Verdict } from '@/features/analysis'
import { useDebounce, useRememberSearch } from '@/shared/hooks'
import { AsyncView, Card, EmptyState } from '@/shared/ui'
import { HistoryFilters } from '../components/HistoryFilters'
import { HistoryTable } from '../components/HistoryTable'

const parseVerdict = (value: string | null): Verdict | '' =>
  value && (VERDICTS as string[]).includes(value) ? (value as Verdict) : ''

/**
 * Filters live in the URL (?q=…&verdict=…) so a filtered view can be
 * bookmarked or shared and survives a page reload. useRememberSearch also restores
 * them when the user opens a report and comes back through the menu.
 */
export function HistoryContainer() {
  useRememberSearch()
  const [params, setParams] = useSearchParams()
  const verdict = parseVerdict(params.get('verdict'))
  const [search, setSearch] = useState(params.get('q') ?? '')
  const debouncedSearch = useDebounce(search.trim(), 400)

  const { items, status, error, reload } = useAnalysesList({
    verdict: verdict || undefined,
    search: debouncedSearch || undefined,
  })

  const updateParam = (key: string, value: string) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  }

  const handleSearchChange = (value: string) => {
    setSearch(value)
    updateParam('q', value.trim())
  }

  return (
    <Card
      title="Analysis history"
      subtitle={status === 'succeeded' ? `${items.length} result(s)` : undefined}
      actions={<HistoryFilters search={search} verdict={verdict} onSearchChange={handleSearchChange} onVerdictChange={(v) => updateParam('verdict', v)} />}
    >
      <AsyncView status={status} error={error} onRetry={reload} hasData={items.length > 0}>
        {items.length === 0 ? (
          <EmptyState
            title="Nothing found"
            description="Try another search or submit a new news item."
            action={
              <Link className="btn btn--primary" to="/analyze">
                Analyze news
              </Link>
            }
          />
        ) : (
          <div className={status === 'loading' ? 'is-stale' : undefined}>
            <HistoryTable items={items} />
          </div>
        )}
      </AsyncView>
    </Card>
  )
}
