import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Ban, Eye, Flag, LoaderCircle, Mic, Pause, Play, Send, ShieldCheck, SkipForward, Square, Trash2, UserPlus, X } from 'lucide-react'
import Header from '../components/layout/Header'
import VoiceNoteBubble from '../components/chat/VoiceNoteBubble'
import { sfx } from '../lib/sfx'
import MascotAvatar from '../components/common/MascotAvatar'
import type { AnonymousSession } from '../services/auth'
import type { PartnerIdentity } from '../services/matching'
import {
  REPORT_REASONS,
  blockPartner,
  fetchMessages,
  reportPartner,
  sendMessage,
  sendVoiceMessage,
  subscribeRoom,
  type ChatMessage,
} from '../services/chat'
import { IDENTITY_FIELDS, type IdentityProfile, type RevealState } from '../services/reveal'

type State =
  | { kind: 'loading' }
  | { kind: 'ready'; session: AnonymousSession; partner: PartnerIdentity }
  | { kind: 'denied'; message: string }

function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

const MAX_VOICE_MS = 60_000

function elapsedLabel(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`
}

interface VoicePreview {
  blob: Blob
  url: string
  durationMs: number
}

export default function ChatPage() {
  const { roomId = '' } = useParams()
  const navigate = useNavigate()
  const [state, setState] = useState<State>({ kind: 'loading' })
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState('')
  const [ended, setEnded] = useState(false)
  const [partnerTyping, setPartnerTyping] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [showReport, setShowReport] = useState(false)
  const [showReveal, setShowReveal] = useState(false)
  const [reveal, setReveal] = useState<RevealState | null>(null)
  const [myProfile, setMyProfile] = useState<IdentityProfile>({})
  const [chosenFields, setChosenFields] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const typingRef = useRef<{ sendTyping: (t: boolean) => void; unsubscribe: () => void } | null>(null)
  const typingTimer = useRef<number | null>(null)
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const [recording, setRecording] = useState(false)
  const [recordMs, setRecordMs] = useState(0)
  const [preview, setPreview] = useState<VoicePreview | null>(null)
  const [previewPlaying, setPreviewPlaying] = useState(false)
  const [sendingVoice, setSendingVoice] = useState(false)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const recordStartRef = useRef(0)
  const recordTimerRef = useRef<number | null>(null)
  const discardRef = useRef(false)
  const previewAudioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        const { ensureAnonymousSession } = await import('../services/auth')
        const matching = await import('../services/matching')
        const session = await ensureAnonymousSession()
        await matching.registerSession(session.identity)
        const match = await matching.getMatchStatus()
        if (cancelled) return
        if (match.state !== 'matched' || match.room_id !== roomId) {
          setState({
            kind: 'denied',
            message:
              match.state === 'ended'
                ? 'This conversation has ended.'
                : 'This room is not yours, or the match is no longer active.',
          })
          return
        }
        setState({ kind: 'ready', session, partner: match.partner })
        const history = await fetchMessages(roomId)
        if (!cancelled) setMessages(history)
        typingRef.current = subscribeRoom(roomId, session.userId, {
          onMessage: (message) => {
            if (message.sender_id !== session.userId) sfx.receive()
            setMessages((prev) =>
              prev.some((m) => m.id === message.id) ? prev : [...prev, message],
            )
          },
          onRoomEnded: () => {
            setEnded(true)
            setPartnerTyping(false)
          },
          onTyping: (typing) => setPartnerTyping(typing),
        })
      } catch (err) {
        if (!cancelled) {
          setState({
            kind: 'denied',
            message: err instanceof Error ? err.message : 'Could not open this chat.',
          })
        }
      }
    })()
    return () => {
      cancelled = true
      typingRef.current?.unsubscribe()
      typingRef.current = null
    }
  }, [roomId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, partnerTyping])

  useEffect(() => {
    if (state.kind !== 'ready') return
    let cancelled = false
    const refresh = () => {
      void import('../services/reveal')
        .then(async (r) => {
          const [revealState, profile] = await Promise.all([
            r.getRevealState(roomId),
            r.getMyIdentityProfile(),
          ])
          if (!cancelled) {
            setReveal(revealState)
            setMyProfile(profile)
          }
        })
        .catch(() => undefined)
    }
    refresh()
    const poll = window.setInterval(refresh, 4000)
    return () => {
      cancelled = true
      window.clearInterval(poll)
    }
  }, [state.kind, roomId])

  async function sendRevealRequest() {
    if (chosenFields.length === 0) {
      setNotice('Choose at least one field to share.')
      return
    }
    setBusy(true)
    try {
      const r = await import('../services/reveal')
      await r.requestReveal(roomId, chosenFields)
      setReveal(await r.getRevealState(roomId))
      setNotice('Reveal request sent. The stranger sees your chosen fields only if they accept.')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Reveal request failed.')
    } finally {
      setBusy(false)
    }
  }

  async function respondReveal(accept: boolean) {
    if (!reveal?.partner_request) return
    setBusy(true)
    try {
      const r = await import('../services/reveal')
      await r.respondReveal(reveal.partner_request.id, accept)
      setReveal(await r.getRevealState(roomId))
      setNotice(accept
        ? 'You accepted. Their shared fields are shown below — yours stay private.'
        : 'You declined. Nothing was shared.')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not respond.')
    } finally {
      setBusy(false)
    }
  }

  async function revokeReveal() {
    setBusy(true)
    try {
      const r = await import('../services/reveal')
      await r.revokeReveal(roomId)
      setReveal(await r.getRevealState(roomId))
      setNotice('Your reveal is revoked. Your fields are hidden again.')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not revoke.')
    } finally {
      setBusy(false)
    }
  }

  async function addFriend() {
    setBusy(true)
    try {
      const f = await import('../services/friends')
      const result = await f.requestFriend(roomId)
      setNotice(result.status === 'accepted'
        ? 'You are now friends! See them on the Friends page.'
        : result.status === 'already_friends'
          ? 'You are already friends.'
          : 'Friend request sent. It completes when they accept.')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Friend request failed.')
    } finally {
      setBusy(false)
    }
  }

  // Safety net: poll messages too, so delivery still works if the
  // realtime socket drops (mobile networks, proxies).
  useEffect(() => {
    if (state.kind !== 'ready' || ended) return
    const poll = window.setInterval(() => {
      void fetchMessages(roomId)
        .then((history) =>
          setMessages((prev) => {
            const known = new Set(prev.map((m) => m.id))
            const fresh = history.filter((m) => !known.has(m.id))
            return fresh.length ? [...prev, ...fresh] : prev
          }),
        )
        .catch(() => undefined)
    }, 3000)
    return () => window.clearInterval(poll)
  }, [state.kind, ended, roomId])

  // Safety net: poll match status in case a realtime event is missed.
  useEffect(() => {
    if (state.kind !== 'ready' || ended) return
    const poll = window.setInterval(() => {
      void import('../services/matching')
        .then((m) => m.getMatchStatus())
        .then((match) => {
          if (match.state !== 'matched' || match.room_id !== roomId) setEnded(true)
        })
        .catch(() => undefined)
    }, 5000)
    return () => window.clearInterval(poll)
  }, [state.kind, ended, roomId])

  async function send() {
    const body = draft.trim()
    if (!body || ended || busy) return
    setBusy(true)
    setNotice(null)
    try {
      const message = await sendMessage(roomId, body)
      sfx.send()
      setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]))
      setDraft('')
      typingRef.current?.sendTyping(false)
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Message could not be sent.')
    } finally {
      setBusy(false)
    }
  }

  function stopStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (recordTimerRef.current) window.clearInterval(recordTimerRef.current)
    recordTimerRef.current = null
  }

  function clearPreview() {
    previewAudioRef.current?.pause()
    previewAudioRef.current = null
    setPreviewPlaying(false)
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev.url)
      return null
    })
  }

  function cancelRecording() {
    discardRef.current = true
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop()
    } else {
      stopStream()
      setRecording(false)
    }
  }

  async function startRecording() {
    if (ended || recording || preview) return
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setNotice('Voice notes are not supported in this browser.')
      return
    }
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      setNotice('Microphone permission was denied. Allow microphone access to send a voice note.')
      return
    }
    const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(
      (type) => MediaRecorder.isTypeSupported(type),
    )
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
    streamRef.current = stream
    recorderRef.current = recorder
    chunksRef.current = []
    discardRef.current = false
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data)
    }
    recorder.onstop = () => {
      const durationMs = Math.min(MAX_VOICE_MS, Date.now() - recordStartRef.current)
      stopStream()
      setRecording(false)
      setRecordMs(0)
      if (discardRef.current) return
      if (durationMs < 500) {
        setNotice('That was too short — hold on a moment longer and try again.')
        return
      }
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' })
      setPreview({ blob, url: URL.createObjectURL(blob), durationMs })
    }
    recordStartRef.current = Date.now()
    setRecordMs(0)
    setNotice(null)
    recorder.start()
    setRecording(true)
    recordTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - recordStartRef.current
      setRecordMs(Math.min(MAX_VOICE_MS, elapsed))
      if (elapsed >= MAX_VOICE_MS && recorderRef.current?.state === 'recording') {
        recorderRef.current.stop()
      }
    }, 200)
  }

  function stopRecording() {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
  }

  function togglePreview() {
    if (!preview) return
    if (!previewAudioRef.current) {
      const audio = new Audio(preview.url)
      audio.addEventListener('ended', () => setPreviewPlaying(false))
      previewAudioRef.current = audio
    }
    if (previewPlaying) {
      previewAudioRef.current.pause()
      setPreviewPlaying(false)
    } else {
      void previewAudioRef.current.play().then(
        () => setPreviewPlaying(true),
        () => setNotice('Could not play the preview.'),
      )
    }
  }

  async function sendVoice() {
    if (!preview || ended || sendingVoice || state.kind !== 'ready') return
    setSendingVoice(true)
    setNotice(null)
    try {
      const message = await sendVoiceMessage(roomId, state.session.userId, preview.blob, preview.durationMs)
      sfx.send()
      setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]))
      clearPreview()
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Voice note could not be sent.')
    } finally {
      setSendingVoice(false)
    }
  }

  // Stop recording/preview if the room ends or the page unmounts.
  useEffect(() => {
    if (ended) {
      cancelRecording()
      clearPreview()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ended])

  useEffect(() => {
    return () => {
      discardRef.current = true
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop()
      }
      stopStream()
      previewAudioRef.current?.pause()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function onDraftChange(value: string) {
    setDraft(value.slice(0, 1000))
    typingRef.current?.sendTyping(value.trim().length > 0)
    if (typingTimer.current) window.clearTimeout(typingTimer.current)
    typingTimer.current = window.setTimeout(() => typingRef.current?.sendTyping(false), 2500)
  }

  async function next() {
    setBusy(true)
    try {
      const matching = await import('../services/matching')
      await matching.nextStranger(roomId)
      navigate('/matching')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not find the next stranger.')
      setBusy(false)
    }
  }

  async function disconnect() {
    setBusy(true)
    try {
      const matching = await import('../services/matching')
      await matching.leaveRoom(roomId)
      navigate('/matching')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not disconnect.')
      setBusy(false)
    }
  }

  async function block() {
    setBusy(true)
    try {
      await blockPartner(roomId)
      navigate('/matching')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not block this stranger.')
      setBusy(false)
    }
  }

  async function report(reason: string) {
    setBusy(true)
    try {
      await reportPartner(roomId, reason)
      setShowReport(false)
      setNotice('Report sent. Thank you — a moderator will review it. You can block or disconnect anytime.')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Report could not be sent.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface text-ink">
      <Header />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pb-6">
        {state.kind === 'loading' && (
          <div className="flex flex-1 items-center justify-center gap-3 text-muted">
            <LoaderCircle className="h-6 w-6 animate-spin" aria-hidden /> Opening your chat…
          </div>
        )}

        {state.kind === 'denied' && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <ShieldCheck className="h-10 w-10 text-brand-emerald" aria-hidden />
            <h1 className="mt-4 text-xl font-bold">Chat unavailable</h1>
            <p className="mt-2 max-w-sm text-sm text-muted">{state.message}</p>
            <Link
              to="/matching"
              className="mt-6 rounded-full bg-brand-emerald px-7 py-3 font-bold text-white transition hover:bg-brand-forest"
            >
              FIND A STRANGER
            </Link>
          </div>
        )}

        {state.kind === 'ready' && (
          <>
            <div className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-10 -mx-4 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <MascotAvatar mascot={state.partner.mascot} />
                <div className="min-w-[140px] flex-1">
                  <p className="truncate font-bold">{state.partner.nickname}</p>
                  <p className="text-xs text-muted">
                    {ended
                      ? 'Conversation ended'
                      : partnerTyping
                        ? 'typing…'
                        : 'Anonymous stranger · be kind'}
                  </p>
                </div>
                <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
                <button
                  type="button"
                  onClick={() => setShowReveal((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-emerald px-2.5 py-1.5 text-[13px] font-bold text-white sm:px-3 sm:py-2 sm:text-sm transition hover:bg-brand-forest"
                >
                  <Eye className="h-4 w-4" aria-hidden /> Reveal
                </button>
                <button
                  type="button"
                  onClick={() => void addFriend()}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-semibold sm:px-3 sm:py-2 sm:text-sm ring-1 ring-line transition hover:ring-brand-emerald disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" aria-hidden /> Friend
                </button>
                <button
                  type="button"
                  onClick={() => setShowReport((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-semibold sm:px-3 sm:py-2 sm:text-sm ring-1 ring-line transition hover:ring-amber-400"
                >
                  <Flag className="h-4 w-4" aria-hidden /> Report
                </button>
                <button
                  type="button"
                  onClick={() => void block()}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-semibold sm:px-3 sm:py-2 sm:text-sm text-red-400 ring-1 ring-line transition hover:ring-red-400 disabled:opacity-60"
                >
                  <Ban className="h-4 w-4" aria-hidden /> Block
                </button>
                </div>
              </div>
              {showReport && (
                <div className="mt-3 rounded-2xl bg-card p-3 ring-1 ring-line">
                  <p className="text-sm font-semibold">Why are you reporting this stranger?</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {REPORT_REASONS.map((reason) => (
                      <button
                        key={reason.id}
                        type="button"
                        disabled={busy}
                        onClick={() => void report(reason.id)}
                        className="rounded-full bg-surface px-3.5 py-1.5 text-sm font-medium ring-1 ring-line transition hover:ring-amber-400 disabled:opacity-60"
                      >
                        {reason.label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-muted">
                    One report never auto-bans anyone. Reports are reviewed by a moderator.
                  </p>
                </div>
              )}
            </div>

            {showReveal && (
              <div className="mt-3 rounded-3xl bg-card p-4 ring-1 ring-line">
                <p className="font-bold">Reveal identity</p>
                <p className="mt-1 text-sm text-muted">
                  You choose exact fields. The stranger sees them only if they accept.
                  Accepting their reveal never reveals yours.
                </p>
                {reveal?.partner_request?.status === 'pending' && (
                  <div className="mt-3 rounded-2xl bg-surface p-3 ring-1 ring-line">
                    <p className="text-sm font-semibold">
                      {state.partner.nickname} wants to reveal:{' '}
                      {reveal.partner_request.shared_fields
                        .map((f) => IDENTITY_FIELDS.find((x) => x.id === f)?.label ?? f)
                        .join(', ')}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button type="button" disabled={busy} onClick={() => void respondReveal(true)}
                        className="rounded-full bg-brand-emerald px-4 py-2 text-sm font-bold text-white hover:bg-brand-forest disabled:opacity-60">
                        Accept & view
                      </button>
                      <button type="button" disabled={busy} onClick={() => void respondReveal(false)}
                        className="rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-line hover:ring-red-400 disabled:opacity-60">
                        Decline
                      </button>
                    </div>
                  </div>
                )}
                {reveal?.partner_fields && (
                  <div className="mt-3 rounded-2xl bg-brand-emerald/10 p-3 ring-1 ring-brand-emerald/40">
                    <p className="text-sm font-bold">{state.partner.nickname} revealed:</p>
                    <ul className="mt-1.5 space-y-1 text-sm">
                      {IDENTITY_FIELDS.filter((f) => reveal.partner_fields?.[f.id]).map((f) => (
                        <li key={f.id}>
                          <span className="text-muted">{f.label}: </span>
                          <span className="font-semibold">{reveal.partner_fields?.[f.id]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {reveal?.my_request?.status === 'accepted' ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <p className="text-sm text-muted">
                      They accepted — your chosen fields are visible to them.
                    </p>
                    <button type="button" disabled={busy} onClick={() => void revokeReveal()}
                      className="rounded-full px-4 py-2 text-sm font-semibold text-red-400 ring-1 ring-line hover:ring-red-400 disabled:opacity-60">
                      Revoke my reveal
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {IDENTITY_FIELDS.map((field) => {
                        const filled = Boolean(myProfile[field.id])
                        const chosen = chosenFields.includes(field.id)
                        return (
                          <button key={field.id} type="button" disabled={!filled}
                            onClick={() => setChosenFields((prev) =>
                              chosen ? prev.filter((x) => x !== field.id) : [...prev, field.id])}
                            className={`rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 transition disabled:opacity-40 ${
                              chosen
                                ? 'bg-brand-emerald text-white ring-brand-emerald'
                                : 'bg-surface ring-line hover:ring-brand-emerald'
                            }`}>
                            {field.label}{filled ? '' : ' (empty)'}
                          </button>
                        )
                      })}
                    </div>
                    {Object.keys(myProfile).length === 0 && (
                      <p className="mt-2 text-sm text-muted">
                        Your identity profile is empty. Fill it privately on the{' '}
                        <Link to="/profile" className="font-semibold text-brand-emerald underline">Profile page</Link>{' '}
                        first — nothing is shared until you send a reveal here.
                      </p>
                    )}
                    <button type="button" disabled={busy || chosenFields.length === 0}
                      onClick={() => void sendRevealRequest()}
                      className="mt-3 rounded-full bg-brand-emerald px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-forest disabled:opacity-50">
                      {reveal?.my_request?.status === 'pending'
                        ? 'Update reveal request'
                        : 'Send reveal request'}
                    </button>
                    {reveal?.my_request?.status === 'pending' && (
                      <p className="mt-2 text-sm text-muted">Waiting for the stranger to accept…</p>
                    )}
                    {reveal?.my_request?.status === 'declined' && (
                      <p className="mt-2 text-sm text-muted">They declined your last reveal. Nothing was shared.</p>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="flex-1 space-y-3 py-5" aria-live="polite">
              <p className="mx-auto max-w-sm rounded-2xl bg-card px-4 py-3 text-center text-xs text-muted ring-1 ring-line">
                You are chatting anonymously as {state.session.identity.nickname}. Never share
                passwords, OTPs or money details with a stranger.
              </p>
              {messages.map((message) => {
                const mine = message.sender_id === state.session.userId
                return (
                  <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[80%] rounded-3xl px-4 py-2.5 ${
                        mine
                          ? 'rounded-br-md bg-brand-emerald text-white'
                          : 'rounded-bl-md bg-card ring-1 ring-line'
                      }`}
                    >
                      {message.kind === 'voice' && message.audio_path ? (
                        <VoiceNoteBubble message={message} mine={mine} />
                      ) : (
                        /* Text only — never raw HTML, so scripts/links cannot inject. */
                        <p className="whitespace-pre-wrap break-words text-[15px]">{message.body}</p>
                      )}
                      <p className={`mt-1 text-right text-[11px] ${mine ? 'text-white/70' : 'text-muted'}`}>
                        {timeLabel(message.created_at)}
                      </p>
                    </div>
                  </div>
                )
              })}
              {partnerTyping && !ended && (
                <p className="text-sm text-muted">{state.partner.nickname} is typing…</p>
              )}
              {ended && (
                <div className="mx-auto max-w-sm rounded-2xl bg-card px-4 py-4 text-center ring-1 ring-line">
                  <p className="font-semibold">That conversation ended</p>
                  <p className="mt-1 text-sm text-muted">
                    You will not be rematched with the same person right away.
                  </p>
                  <Link
                    to="/matching"
                    className="mt-4 inline-block rounded-full bg-brand-emerald px-6 py-2.5 font-bold text-white transition hover:bg-brand-forest"
                  >
                    FIND A NEW STRANGER
                  </Link>
                </div>
              )}
              <div ref={bottomRef} className="h-2 scroll-mb-56" />
            </div>

            {notice && (
              <p className="mb-3 rounded-2xl bg-card px-4 py-3 text-sm ring-1 ring-line" role="status">
                {notice}
              </p>
            )}

            <div className="sticky bottom-0 bg-surface pb-2 pt-2">
              {recording ? (
                <>
                  <div className="flex items-center gap-2 rounded-3xl bg-card px-3 py-2 ring-1 ring-line">
                    <span className="ml-1 h-3 w-3 shrink-0 animate-pulse rounded-full bg-red-500" aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                      Recording… {elapsedLabel(recordMs)} / 1:00
                    </span>
                    <button
                      type="button"
                      onClick={cancelRecording}
                      aria-label="Cancel recording"
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-red-400 ring-1 ring-line transition hover:ring-red-400"
                    >
                      <Trash2 className="h-5 w-5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={stopRecording}
                      aria-label="Stop recording"
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-emerald text-white transition hover:bg-brand-forest"
                    >
                      <Square className="h-5 w-5" aria-hidden />
                    </button>
                  </div>
                  <p className="mt-1.5 text-center text-[11px] text-muted">
                    Your voice can reveal who you are — the other person could record it.
                  </p>
                </>
              ) : preview ? (
                <>
                  <div className="flex items-center gap-2 rounded-3xl bg-card px-3 py-2 ring-1 ring-line">
                    <button
                      type="button"
                      onClick={togglePreview}
                      aria-label={previewPlaying ? 'Pause preview' : 'Play preview'}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-emerald text-white transition hover:bg-brand-forest"
                    >
                      {previewPlaying ? (
                        <Pause className="h-5 w-5" aria-hidden />
                      ) : (
                        <Play className="ml-0.5 h-5 w-5" aria-hidden />
                      )}
                    </button>
                    <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">
                      Voice note · {elapsedLabel(preview.durationMs)}
                    </span>
                    <button
                      type="button"
                      onClick={clearPreview}
                      disabled={sendingVoice}
                      aria-label="Discard voice note"
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-red-400 ring-1 ring-line transition hover:ring-red-400 disabled:opacity-50"
                    >
                      <Trash2 className="h-5 w-5" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => void sendVoice()}
                      disabled={sendingVoice || ended}
                      aria-label="Send voice note"
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-emerald text-white transition hover:bg-brand-forest disabled:opacity-50"
                    >
                      {sendingVoice ? (
                        <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />
                      ) : (
                        <Send className="h-5 w-5" aria-hidden />
                      )}
                    </button>
                  </div>
                  <p className="mt-1.5 text-center text-[11px] text-muted">
                    Your voice can reveal who you are — the other person could record it.
                  </p>
                </>
              ) : (
                <div className="flex items-end gap-2">
                  <label className="sr-only" htmlFor="greendate-message">
                    Message
                  </label>
                  <textarea
                    id="greendate-message"
                    value={draft}
                    disabled={ended}
                    rows={1}
                    maxLength={1000}
                    placeholder={ended ? 'Conversation ended' : 'Say hello…'}
                    onChange={(e) => onDraftChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        void send()
                      }
                    }}
                    className="max-h-32 min-w-0 flex-1 resize-none rounded-3xl bg-card px-4 py-3 text-[15px] ring-1 ring-line outline-none placeholder:text-muted focus:ring-brand-emerald disabled:opacity-60"
                  />
                  {!ended && draft.trim().length === 0 ? (
                    <button
                      type="button"
                      onClick={() => void startRecording()}
                      aria-label="Record a voice note"
                      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-emerald text-white transition hover:bg-brand-forest"
                    >
                      <Mic className="h-5 w-5" aria-hidden />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void send()}
                      disabled={ended || busy || draft.trim().length === 0}
                      aria-label="Send message"
                      className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-emerald text-white transition hover:bg-brand-forest disabled:opacity-50"
                    >
                      <Send className="h-5 w-5" aria-hidden />
                    </button>
                  )}
                </div>
              )}
              <div className="mt-3 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => void next()}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 font-semibold ring-1 ring-line transition hover:ring-brand-emerald disabled:opacity-60"
                >
                  <SkipForward className="h-4 w-4" aria-hidden /> Next stranger
                </button>
                <button
                  type="button"
                  onClick={() => void disconnect()}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 font-semibold text-red-400 ring-1 ring-line transition hover:ring-red-400 disabled:opacity-60"
                >
                  <X className="h-4 w-4" aria-hidden /> Disconnect
                </button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
