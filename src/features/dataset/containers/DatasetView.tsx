import { lazy, Suspense } from 'react'
import { Spinner } from '@/shared/ui'
import type { DatasetVersion } from '../components/DatasetVersionSwitch'

/**
 * Component-level code splitting: each implementation is its own chunk.
 * The baseline (slow) version is downloaded only if someone switches to it,
 * and react-window comes only with the optimized version.
 */
const DatasetBaseline = lazy(() => import('./DatasetBaseline').then((m) => ({ default: m.DatasetBaseline })))
const DatasetOptimized = lazy(() => import('./DatasetOptimized').then((m) => ({ default: m.DatasetOptimized })))

export function DatasetView({ version }: { version: DatasetVersion }) {
  return (
    <Suspense fallback={<Spinner label="Loading component…" />}>
      {version === 'baseline' ? <DatasetBaseline /> : <DatasetOptimized />}
    </Suspense>
  )
}
