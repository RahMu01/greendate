import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  LoaderCircle,
  MessagesSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  SkipForward,
  X,
} from 'lucide-react'
import Header from '../components/layout/Header'
import { useOnlineCount } from '../lib/presence'
import { sfx } from '../lib/sfx'
import Footer from '../components/layout/Footer'
import MascotAvatar from '../components/common/MascotAvatar'
import type { AnonymousSession } from '../services/auth'
import type { MatchStatus } from '../services/matching'

type State =
  | { kind: 'loading' }
  | { kind: 'ready'; session: AnonymousSession; match: MatchStatus }
  | { kind: 'error'; message: string }

export default function MatchingPage() {
  const navigate = useNavigate()
  const [state, setState] = useState<State>({ kind: 'loading' })
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [waitSecs, setWaitSecs] = useState(0)
  const online = useOnlineCount()
  const stateRef = useRef(state)
  const prevMatch = useRef<string>('')
  useEffect(() => {
    if (state.kind === 'ready' && state.match.state === 'matched' && prevMatch.current !== 'matched') sfx.matchVoice()
    if (state.kind === 'ready') prevMatch.current = state.match.state
  }, [state])
  useEffect(() => {
    stateRef.current = state
  }, [state])

  const load = useCallback(async () => {
    setState({ kind: 'loading' })
    try {
      const { ensureAnonymousSession } = await import('../services/auth')
      const matching = await import('../services/matching')
      const session = await ensureAnonymousSession()
      await matching.registerSession(session.identity)
      const match = await matching.getMatchStatus()
      setState({ kind: 'ready', session, match })
    } catch (err) {
      setState({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Could not start an anonymous session.',
      })
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const { ensureAnonymousSession } = await import('../services/auth')
        const matching = await import('../services/matching')
        const session = await ensureAnonymousSession()
        await matching.registerSession(session.identity)
        const match = await matching.getMatchStatus()
        if (!cancelled) setState({ kind: 'ready', session, match })
      } catch (err) {
        if (!cancelled) {
          setState({
            kind: 'error',
            message: err instanceof Error ? err.message : 'Could not start an anonymous session.',
          })
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (state.kind !== 'ready') return
    if (state.match.state !== 'waiting' && state.match.state !== 'matched') return
    const poll = window.setInterval(() => {
      void import('../services/matching')
        .then((m) => m.getMatchStatus())
        .then((match) => {
          const current = stateRef.current
          if (current.kind === 'ready') setState({ ...current, match })
        })
        .catch(() => undefined)
    }, 2000)
    const beat = window.setInterval(() => {
      void import('../services/matching')
        .then((m) => m.heartbeat())
        .catch(() => undefined)
    }, 30000)
    return () => {
      window.clearInterval(poll)
      window.clearInterval(beat)
    }
  }, [state])

  useEffect(() => {
    if (state.kind !== 'ready' || state.match.state !== 'waiting') return
    const t = window.setInterval(() => setWaitSecs((v) => v + 1), 1000)
    return () => window.clearInterval(t)
  }, [state])

  // Funny full voice while waiting when few people are online (once per search).
  const waitingVoicePlayed = useRef(false)
  useEffect(() => {
    if (state.kind !== 'ready' || state.match.state !== 'waiting') {
      waitingVoicePlayed.current = false
      if (state.kind === 'ready' && state.match.state !== 'waiting') sfx.stopWaitingVoice()
      return
    }
    if (waitSecs >= 10 && !waitingVoicePlayed.current && (online === null || online <= 3)) {
      waitingVoicePlayed.current = true
      void sfx.waitingVoice()
    }
  }, [state, waitSecs, online])

  async function act(fn: () => Promise<MatchStatus>, failMessage: string) {
    if (state.kind !== 'ready') return
    setBusy(true)
    setNotice(null)
    try {
      const match = await fn()
      setState({ ...state, match })
    } catch (err) {
      setNotice(err instanceof Error ? err.message : failMessage)
    } finally {
      setBusy(false)
    }
  }

  const findStranger = () => {
    setWaitSecs(0)
    return act(async () => (await import('../services/matching')).joinQueue(), 'Could not join the queue.')
  }
  const cancelSearch = () =>
    act(async () => (await import('../services/matching')).cancelQueue(), 'Could not cancel.')
  const disconnect = (roomId: string) =>
    act(async () => (await import('../services/matching')).leaveRoom(roomId), 'Could not disconnect.')
  const next = (roomId: string) =>
    act(async () => (await import('../services/matching')).nextStranger(roomId), 'Could not find the next stranger.')

  async function newIdentity() {
    if (state.kind !== 'ready') return
    setBusy(true)
    try {
      const auth = await import('../services/auth')
      const matching = await import('../services/matching')
      if (state.match.state === 'matched') await matching.leaveRoom(state.match.room_id).catch(() => undefined)
      if (state.match.state === 'waiting') await matching.cancelQueue().catch(() => undefined)
      await auth.endAnonymousSession(state.session.userId)
      const session = await auth.ensureAnonymousSession()
      await matching.registerSession(session.identity)
      setState({ kind: 'ready', session, match: { state: 'idle' } })
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not create a new identity.')
    } finally {
      setBusy(false)
    }
  }

  async function endSession() {
    if (state.kind !== 'ready') return
    setBusy(true)
    try {
      const matching = await import('../services/matching')
      if (state.match.state === 'matched') await matching.leaveRoom(state.match.room_id).catch(() => undefined)
      if (state.match.state === 'waiting') await matching.cancelQueue().catch(() => undefined)
      const { endAnonymousSession } = await import('../services/auth')
      await endAnonymousSession(state.session.userId)
    } catch {
      /* leaving anyway */
    }
    navigate('/')
  }

  return (
    <div className="min-h-svh bg-surface text-ink">
      <Header />
      <main className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-12 text-center sm:px-6">
        <Link to="/" className="self-start text-sm font-medium text-muted transition hover:text-brand-emerald">
          <span className="inline-flex items-center gap-1.5">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Back home
          </span>
        </Link>

        {state.kind === 'loading' && (
          <div className="py-20" role="status">
            <LoaderCircle className="mx-auto h-10 w-10 animate-spin text-brand-emerald" aria-hidden />
            <p className="mt-4 text-muted">Creating your anonymous identity…</p>
          </div>
        )}

        {state.kind === 'error' && (
          <div className="mt-10 w-full rounded-3xl bg-card p-6 ring-1 ring-line" role="alert">
            <h1 className="text-xl font-bold">We could not start your session</h1>
            <p className="mt-2 text-sm text-muted">{state.message}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="mt-5 rounded-full bg-brand-emerald px-6 py-2.5 font-semibold text-white transition hover:bg-brand-forest"
            >
              Try again
            </button>
          </div>
        )}

        {state.kind === 'ready' && (
          <>
            <div className="mt-8">
              <MascotAvatar mascot={state.session.identity.mascot} size="lg" />
            </div>
            <h1 className="mt-5 text-3xl font-bold tracking-tight">
              You are {state.session.identity.nickname}
            </h1>
            <p className="mt-2 inline-flex items-center gap-2 text-sm text-muted">
              <span className="gd-pulse-dot h-2.5 w-2.5 rounded-full bg-brand-emerald" aria-hidden />
              Anonymous session active · no account, no student ID{online !== null && ` · ${online} online now`}
            </p>

            {notice && (
              <p role="alert" className="mt-4 max-w-md text-sm text-red-400">
                {notice}
              </p>
            )}

            <div className="mt-8 w-full rounded-3xl bg-card p-6 ring-1 ring-line">
              {state.match.state === 'idle' && (
                <>
                  <Search className="mx-auto h-8 w-8 text-brand-emerald" aria-hidden />
                  <h2 className="mt-3 font-semibold">Ready to meet a stranger?</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    The server pairs you with exactly one other person waiting right
                    now. Blocked users are never matched with you.
                  </p>
                  <button
                    type="button"
                    onClick={() => { sfx.pop(); void findStranger() }}
                    disabled={busy}
                    className="mt-5 rounded-full bg-brand-emerald px-7 py-3 font-bold text-white transition hover:bg-brand-forest disabled:opacity-60"
                  >
                    {busy ? 'Joining…' : 'FIND A STRANGER'}
                  </button>
                </>
              )}

              {state.match.state === 'waiting' && (
                <>
                  <LoaderCircle className="mx-auto h-9 w-9 animate-spin text-brand-emerald" aria-hidden />
                  <h2 className="mt-3 font-semibold">Looking for someone online…</h2>
                  <p className="mt-1.5 text-sm text-muted">
                    You are in the queue as {state.session.identity.nickname}. Keep this
                    tab open — we will connect you the moment a stranger arrives.
                  </p>
                  <button
                    type="button"
                    onClick={() => void cancelSearch()}
                    disabled={busy}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-surface px-6 py-2.5 font-semibold ring-1 ring-line transition hover:ring-red-400 disabled:opacity-60"
                  >
                    <X className="h-4 w-4" aria-hidden /> Cancel search
                  </button>
                  {waitSecs >= 15 && (
                    <div className="mt-5 rounded-2xl bg-surface p-4 ring-1 ring-line">
                      <p className="text-sm text-muted">
                        Nobody is active right now ({waitSecs}s). Chat with our bot
                        while you wait — it is clearly a bot, not a fake student.
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('/bot')}
                        className="mt-3 rounded-full bg-brand-emerald px-6 py-2.5 font-bold text-white transition hover:bg-brand-forest"
                      >
                        🤖 CHAT WITH GREENBOT
                      </button>
                    </div>
                  )}
                </>
              )}

              {state.match.state === 'matched' && (
                <>
                  <div className="flex items-end justify-center gap-4">
                    <MascotAvatar mascot={state.session.identity.mascot} />
                    <MessagesSquare className="mb-2 h-6 w-6 text-brand-emerald" aria-hidden />
                    <MascotAvatar mascot={state.match.partner.mascot} size="lg" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold">Someone is here! Say hello.</h2>
                  <p className="mt-1.5 text-sm text-muted">
                    You matched with{' '}
                    <span className="font-semibold text-ink">{state.match.partner.nickname}</span>.
                    Your private room is ready — only you two can enter it.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        state.match.state === 'matched' &&
                        navigate(`/chat/${state.match.room_id}`)
                      }
                      className="rounded-full bg-brand-emerald px-6 py-2.5 font-bold text-white transition hover:bg-brand-forest"
                    >
                      OPEN CHAT
                    </button>
                    <button
                      type="button"
                      onClick={() => state.match.state === 'matched' && void next(state.match.room_id)}
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-full bg-surface px-5 py-2.5 font-semibold ring-1 ring-line transition hover:ring-brand-emerald disabled:opacity-60"
                    >
                      <SkipForward className="h-4 w-4" aria-hidden /> Next stranger
                    </button>
                    <button
                      type="button"
                      onClick={() => state.match.state === 'matched' && void disconnect(state.match.room_id)}
                      disabled={busy}
                      className="rounded-full bg-surface px-5 py-2.5 font-semibold text-red-400 ring-1 ring-line transition hover:ring-red-400 disabled:opacity-60"
                    >
                      Disconnect
                    </button>
                  </div>
                </>
              )}

              {state.match.state === 'ended' && (
                <>
                  <h2 className="font-semibold">That conversation ended</h2>
                  <p className="mt-1.5 text-sm text-muted">
                    The stranger disconnected, or you did. You will not be rematched
                    with the same person right away.
                  </p>
                  <button
                    type="button"
                    onClick={() => void findStranger()}
                    disabled={busy}
                    className="mt-5 rounded-full bg-brand-emerald px-7 py-3 font-bold text-white transition hover:bg-brand-forest disabled:opacity-60"
                  >
                    FIND A NEW STRANGER
                  </button>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => void newIdentity()}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 text-sm font-semibold ring-1 ring-line transition hover:ring-brand-emerald disabled:opacity-60"
              >
                <RefreshCw className="h-4 w-4" aria-hidden /> New mascot identity
              </button>
              <button
                type="button"
                onClick={() => void endSession()}
                disabled={busy}
                className="rounded-full bg-card px-5 py-2.5 text-sm font-semibold text-red-400 ring-1 ring-line transition hover:ring-red-400 disabled:opacity-60"
              >
                End session
              </button>
            </div>

            <p className="mt-8 inline-flex max-w-md items-start gap-2 text-left text-sm text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-emerald" aria-hidden />
              Your real identity is never linked to your mascot. Reveal happens
              later, only field-by-field with your consent.
            </p>
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
