import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, Pause, Play } from 'lucide-react'
import { getVoiceUrl, type ChatMessage } from '../../services/chat'

/** Only one voice note plays at a time, across the whole chat. */
let stopCurrent: (() => void) | null = null

function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

/** Decorative bars, deterministic from the message id (not real waveform data). */
function barHeights(seed: string): number[] {
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  return Array.from({ length: 24 }, () => {
    hash = (hash * 1103515245 + 12345) >>> 0
    return 5 + ((hash >> 8) % 15)
  })
}

export default function VoiceNoteBubble({
  message,
  mine,
}: {
  message: ChatMessage
  mine: boolean
}) {
  const durationMs = message.duration_ms ?? 0
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [progress, setProgress] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const urlRef = useRef<string | null>(null)
  const bars = barHeights(message.id)

  useEffect(() => {
    return () => {
      audioRef.current?.pause()
      audioRef.current = null
    }
  }, [])

  function pause() {
    audioRef.current?.pause()
    setPlaying(false)
  }

  async function toggle() {
    if (playing) {
      pause()
      return
    }
    if (!message.audio_path) return
    setError(false)
    try {
      if (!audioRef.current) {
        setLoading(true)
        if (!urlRef.current) urlRef.current = await getVoiceUrl(message.audio_path)
        const audio = new Audio(urlRef.current)
        audio.preload = 'auto'
        audio.addEventListener('timeupdate', () => {
          // MediaRecorder webm often reports Infinity duration in Chrome,
          // so progress is measured against the recorded duration instead.
          if (durationMs > 0) {
            setProgress(Math.min(1, (audio.currentTime * 1000) / durationMs))
          }
        })
        audio.addEventListener('ended', () => {
          setPlaying(false)
          setProgress(0)
        })
        audio.addEventListener('error', () => {
          setPlaying(false)
          setError(true)
          urlRef.current = null
          audioRef.current = null
        })
        audioRef.current = audio
        setLoading(false)
      }
      if (stopCurrent && stopCurrent !== pause) stopCurrent()
      stopCurrent = pause
      await audioRef.current.play()
      setPlaying(true)
    } catch {
      setLoading(false)
      setPlaying(false)
      setError(true)
      urlRef.current = null
      audioRef.current = null
    }
  }

  const label =
    progress > 0
      ? `${formatDuration(progress * durationMs)} / ${formatDuration(durationMs)}`
      : formatDuration(durationMs)

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <button
        type="button"
        onClick={() => void toggle()}
        disabled={loading}
        aria-label={playing ? 'Pause voice note' : 'Play voice note'}
        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition disabled:opacity-60 ${
          mine
            ? 'bg-white/25 text-white hover:bg-white/35'
            : 'bg-brand-emerald text-white hover:bg-brand-forest'
        }`}
      >
        {loading ? (
          <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />
        ) : playing ? (
          <Pause className="h-5 w-5" aria-hidden />
        ) : (
          <Play className="ml-0.5 h-5 w-5" aria-hidden />
        )}
      </button>
      <div className="min-w-0">
        <div className="flex h-5 items-center gap-[2px]" aria-hidden>
          {bars.map((height, i) => {
            const filled = progress > 0 && i / bars.length <= progress
            return (
              <span
                key={i}
                style={{ height: `${height}px` }}
                className={`w-[3px] shrink-0 rounded-full ${
                  mine
                    ? filled
                      ? 'bg-white'
                      : 'bg-white/40'
                    : filled
                      ? 'bg-brand-emerald'
                      : 'bg-muted/40'
                }`}
              />
            )
          })}
        </div>
        <p className={`mt-0.5 text-[11px] ${mine ? 'text-white/70' : 'text-muted'}`}>
          {error ? 'Could not load — tap play to retry' : `Voice note · ${label}`}
        </p>
      </div>
    </div>
  )
}
