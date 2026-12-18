import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LoaderCircle, MessagesSquare } from 'lucide-react'

export default function StartChatButton({ className = '' }: { className?: string }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function start() {
    setBusy(true)
    setError(null)
    try {
      const { ensureAnonymousSession } = await import('../../services/auth')
      await ensureAnonymousSession()
      navigate('/matching')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start an anonymous session.')
      setBusy(false)
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => void start()}
        disabled={busy}
        className={`inline-flex items-center gap-2 rounded-full gd-glow bg-brand-emerald px-7 py-3.5 font-bold text-white transition hover:bg-brand-forest disabled:cursor-wait disabled:opacity-70 ${className}`}
      >
        {busy ? (
          <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />
        ) : (
          <MessagesSquare className="h-5 w-5" aria-hidden />
        )}
        {busy ? 'Creating your mascot…' : 'START CHAT'}
      </button>
      {error && (
        <span role="alert" className="max-w-sm text-sm text-red-400">
          {error}
        </span>
      )}
    </span>
  )
}
