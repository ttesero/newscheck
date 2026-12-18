import { memo, useEffect, useState } from 'react'

/**
 * "Data loaded N s ago". The per-second state lives HERE (state colocation),
 * so every tick re-renders only this tiny component, not the whole table.
 */
export const LiveTicker = memo(function LiveTicker({ since }: { since: string | null }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const seconds = since ? Math.max(0, Math.round((now - new Date(since).getTime()) / 1000)) : 0
  return <span className="dataset-toolbar__ticker">Data loaded {seconds} s ago</span>
})
