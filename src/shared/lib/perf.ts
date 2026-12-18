import type { ProfilerOnRenderCallback } from 'react'

/**
 * Tiny in-app profiler used for Assignment 2 measurements.
 * React calls `onRender` after every commit of the wrapped tree with the time
 * spent rendering it. In the normal production build React disables this,
 * so samples are collected in `npm run dev` and in the special profiling build.
 */

export interface RenderSample {
  id: string
  phase: string
  /** milliseconds spent rendering this commit */
  duration: number
  /** when the commit happened (performance.now() clock) */
  at: number
}

const MAX_SAMPLES = 5000
const samples: RenderSample[] = []

export const recordRender: ProfilerOnRenderCallback = (id, phase, actualDuration, _baseDuration, _startTime, commitTime) => {
  samples.push({ id, phase, duration: actualDuration, at: commitTime })
  if (samples.length > MAX_SAMPLES) samples.splice(0, samples.length - MAX_SAMPLES)
}

export const perfSamples = {
  all: (): readonly RenderSample[] => samples,
  clear: () => {
    samples.length = 0
  },
}

declare global {
  interface Window {
    __ncPerf?: typeof perfSamples
  }
}

// exposed for the automated measurement script and for the browser console
if (typeof window !== 'undefined') window.__ncPerf = perfSamples
