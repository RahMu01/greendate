import { useCallback, useEffect, useState } from 'react'
import { Ban, Check, LoaderCircle, ShieldAlert, Trash2, X } from 'lucide-react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import type { AdminReport } from '../services/admin'

export default function AdminPage() {
  const [state, setState] = useState<'loading' | 'denied' | 'ready'>('loading')
  const [reports, setReports] = useState<AdminReport[]>([])
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    try {
      const { ensureAnonymousSession } = await import('../services/auth')
      const admin = await import('../services/admin')
      await ensureAnonymousSession()
      if (!(await admin.amIAdmin())) {
        setState('denied')
        return
      }
      setReports(await admin.adminListReports())
      setState('ready')
    } catch {
      setState('denied')
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      if (!cancelled) await load()
    })()
    return () => {
      cancelled = true
    }
  }, [load])

  async function act(reportId: string, action: 'dismiss_report' | 'action_report', banHours?: number) {
    setBusy(true)
    try {
      const admin = await import('../services/admin')
      await admin.adminActionReport(reportId, action, banHours)
      setNotice(action === 'dismiss_report' ? 'Report dismissed.' : 'Report actioned.')
      await load()
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Action failed.')
    } finally {
      setBusy(false)
    }
  }

  async function cleanup() {
    setBusy(true)
    try {
      const admin = await import('../services/admin')
      const result = await admin.cleanupOldData()
      setNotice(`Cleanup done. Deleted ${result.deleted_rooms} old ended rooms.`)
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Cleanup failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-svh bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <ShieldAlert className="h-6 w-6 text-brand-emerald" aria-hidden /> Moderation
        </h1>

        {state === 'loading' && (
          <p className="mt-6 flex items-center gap-2 text-muted">
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden /> Checking access…
          </p>
        )}

        {state === 'denied' && (
          <div className="mt-6 rounded-3xl bg-card p-6 ring-1 ring-line">
            <p className="font-semibold">Admin only</p>
            <p className="mt-1.5 text-sm text-muted">
              This dashboard opens only for accounts on the server-side admin allowlist.
              The site owner adds their user id in Supabase (see supabase/README.md).
            </p>
          </div>
        )}

        {state === 'ready' && (
          <>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <p className="text-sm text-muted">{reports.length} open report(s). Evidence is limited to the last 10 messages of the reported room.</p>
              <button type="button" onClick={() => void cleanup()} disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-line hover:ring-brand-emerald disabled:opacity-60">
                <Trash2 className="h-4 w-4" aria-hidden /> Run retention cleanup
              </button>
            </div>
            {notice && <p className="mt-4 rounded-2xl bg-card px-4 py-3 text-sm ring-1 ring-line">{notice}</p>}
            <ul className="mt-5 space-y-4">
              {reports.map((r) => (
                <li key={r.id} className="rounded-3xl bg-card p-5 ring-1 ring-line">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-emerald/15 px-3 py-1 text-sm font-bold text-brand-emerald">
                      {r.reason.replaceAll('_', ' ')}
                    </span>
                    <span className="text-xs text-muted">{new Date(r.created_at).toLocaleString()}</span>
                  </div>
                  <div className="mt-3 space-y-1.5 rounded-2xl bg-surface p-3 ring-1 ring-line">
                    {r.evidence.length === 0 && <p className="text-sm text-muted">No messages in room.</p>}
                    {r.evidence.map((m, i) => (
                      <p key={i} className="text-sm">
                        <span className={m.sender_id === r.reported_id ? 'font-bold text-red-400' : 'font-semibold'}>
                          {m.sender_id === r.reported_id ? 'Reported: ' : 'Reporter: '}
                        </span>
                        {m.body}
                      </p>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" disabled={busy} onClick={() => void act(r.id, 'dismiss_report')}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-line hover:ring-brand-emerald disabled:opacity-60">
                      <X className="h-4 w-4" aria-hidden /> Dismiss
                    </button>
                    <button type="button" disabled={busy} onClick={() => void act(r.id, 'action_report')}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-line hover:ring-amber-400 disabled:opacity-60">
                      <Check className="h-4 w-4" aria-hidden /> Action (no ban)
                    </button>
                    <button type="button" disabled={busy} onClick={() => void act(r.id, 'action_report', 24)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-red-500/90 px-4 py-2 text-sm font-bold text-white hover:bg-red-500 disabled:opacity-60">
                      <Ban className="h-4 w-4" aria-hidden /> Action + ban 24h
                    </button>
                    <button type="button" disabled={busy} onClick={() => void act(r.id, 'action_report', 24 * 7)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-500 disabled:opacity-60">
                      <Ban className="h-4 w-4" aria-hidden /> Action + ban 7 days
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {reports.length === 0 && (
              <p className="mt-6 rounded-3xl bg-card p-6 text-center text-sm text-muted ring-1 ring-line">
                No open reports. 🎉
              </p>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
