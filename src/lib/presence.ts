import { useEffect, useState } from 'react'

// Real online count via Supabase Presence: each open tab tracks itself on a
// shared channel; the count is the number of distinct presence keys.
// Never fabricated — shows null until the first sync arrives.
let count: number | null = null
const listeners = new Set<(n: number | null) => void>()
let started = false

function start() {
  if (started) return
  started = true
  void import('./supabase').then(({ supabase }) => {
    if (!supabase) return
    const key = crypto.randomUUID()
    const channel = supabase.channel('greendate-presence', {
      config: { presence: { key } },
    })
    channel
      .on('presence', { event: 'sync' }, () => {
        count = Object.keys(channel.presenceState()).length
        listeners.forEach((fn) => fn(count))
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          void channel.track({ online_at: new Date().toISOString() })
        }
      })
  })
}

export function useOnlineCount(): number | null {
  const [n, setN] = useState<number | null>(count)
  useEffect(() => {
    start()
    listeners.add(setN)
    setN(count)
    return () => {
      listeners.delete(setN)
    }
  }, [])
  return n
}
