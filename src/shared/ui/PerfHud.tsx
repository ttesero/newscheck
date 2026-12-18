import { useEffect, useRef } from 'react'
import { perfSamples } from '@/shared/lib/perf'

interface PerfHudProps {
  /** id of the element whose DOM size is reported */
  targetId: string
}

/**
 * Small live performance panel: last render time, renders in the last 5 s and DOM size.
 * It updates its text directly every 0.5 s (no React state), so it never
 * causes extra renders itself and does not distort the measurements.
 */
export function PerfHud({ targetId }: PerfHudProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setInterval(() => {
      const el = ref.current
      if (!el) return
      const now = performance.now()
      const all = perfSamples.all()
      const recent = all.filter((s) => now - s.at < 5000)
      const total = recent.reduce((sum, s) => sum + s.duration, 0)
      const last = all[all.length - 1]
      const nodes = document.getElementById(targetId)?.getElementsByTagName('*').length ?? 0
      el.textContent = last
        ? `Last render ${last.duration.toFixed(1)} ms · ${recent.length} renders in 5 s · ${total.toFixed(0)} ms rendering in 5 s · ${nodes.toLocaleString('en-US')} DOM nodes`
        : `No profiler data (production build) · ${nodes.toLocaleString('en-US')} DOM nodes`
    }, 500)
    return () => window.clearInterval(timer)
  }, [targetId])

  return <div className="perf-hud" ref={ref} aria-hidden="true" />
}
