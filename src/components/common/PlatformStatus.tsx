import { useEffect, useState } from 'react'
import { useOnlineCount } from '../../lib/presence'
import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'

type State =
  | { kind: 'checking' }
  | { kind: 'online' }
  | { kind: 'setup' }
  | { kind: 'offline'; detail: string }

/**
 * Honest platform status. Online-user and conversation counts appear only
 * when realtime presence exists (Phase 5) — never invented numbers.
 */
export default function PlatformStatus() {
  const [state, setState] = useState<State>({ kind: 'checking' })
  const online = useOnlineCount()
  const [visits, setVisits] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    void import('../../lib/supabase').then(async ({ supabase }) => {
      if (!supabase) return
      try {
        const counted = sessionStorage.getItem('greendate-visit-counted')
        const { data } = counted
          ? await supabase.rpc('get_total_visits')
          : await supabase.rpc('increment_visit')
        if (!counted) sessionStorage.setItem('greendate-visit-counted', 'yes')
        if (!cancelled && typeof data === 'number') setVisits(data)
      } catch { /* counter is best-effort */ }
    })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    let cancelled = false
    void import('../../lib/supabase')
      .then(({ checkSupabaseConnection }) => checkSupabaseConnection())
      .then((result) => {
        if (cancelled) return
        if (result.status === 'reachable') setState({ kind: 'online' })
        else if (result.status === 'not-configured') setState({ kind: 'setup' })
        else setState({ kind: 'offline', detail: result.detail })
      })
      .catch(() => {
        if (!cancelled) setState({ kind: 'offline', detail: 'Could not check the backend.' })
      })
    return () => { cancelled = true }
  }, [])

  return (
    <div className="inline-flex flex-wrap items-center gap-x-4 gap-y-1 rounded-full bg-card px-4 py-2 text-sm ring-1 ring-line" role="status">
      {state.kind === 'checking' && (
        <span className="inline-flex items-center gap-2 text-muted">
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> Checking platform…
        </span>
      )}
      {state.kind === 'online' && (
        <span className="inline-flex items-center gap-2">
          <span className="gd-pulse-dot h-2.5 w-2.5 rounded-full bg-brand-emerald" aria-hidden />
          Platform online
          <span className="text-muted">· {online === null ? 'counting who is online…' : `${online} ${online === 1 ? 'person' : 'people'} online now`}{visits !== null && <span className="text-muted">· {visits.toLocaleString()} visits</span>}</span>
        </span>
      )}
      {state.kind === 'setup' && (
        <span className="inline-flex items-center gap-2 text-amber-500">
          <CircleAlert className="h-4 w-4" aria-hidden />
          Backend setup in progress
          <span className="text-muted">· chatting opens after anonymous sign-in (Phase 3)</span>
        </span>
      )}
      {state.kind === 'offline' && (
        <span className="inline-flex items-center gap-2 text-red-400">
          <CircleAlert className="h-4 w-4" aria-hidden /> Backend unreachable
          <span className="text-muted">{state.detail}</span>
        </span>
      )}
      {state.kind === 'online' && <CircleCheck className="h-4 w-4 text-brand-emerald" aria-hidden />}
    </div>
  )
}
