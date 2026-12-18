import { Profiler, type ReactNode } from 'react'
import { recordRender } from '@/shared/lib/perf'

/** Wraps a subtree in React's <Profiler> and stores every commit duration. */
export function PerfProfiler({ id, children }: { id: string; children: ReactNode }) {
  return (
    <Profiler id={id} onRender={recordRender}>
      {children}
    </Profiler>
  )
}
