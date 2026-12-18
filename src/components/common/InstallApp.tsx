import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'
import { sfx } from '../../lib/sfx'

type InstallPrompt = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export default function InstallApp() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null)
  const [iosHint, setIosHint] = useState(false)
  const [hidden, setHidden] = useState(true)

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as { standalone?: boolean }).standalone === true
    if (standalone) return
    try {
      if (localStorage.getItem('greendate-install') === 'dismissed') return
    } catch {
      /* ignore */
    }
    const onPrompt = (e: Event) => {
      e.preventDefault()
      setPrompt(e as InstallPrompt)
      setHidden(false)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent)
    if (isIos) {
      setIosHint(true)
      setHidden(false)
    }
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  if (hidden || (!prompt && !iosHint)) return null

  function dismiss() {
    try {
      localStorage.setItem('greendate-install', 'dismissed')
    } catch {
      /* ignore */
    }
    setHidden(true)
  }

  return (
    <div className="gd-fade-up fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-md items-center gap-3 rounded-3xl bg-brand-deep p-3 pl-4 text-white shadow-2xl shadow-black/40 ring-1 ring-brand-emerald/40">
      <img src="/icon-192.png" alt="" className="h-11 w-11 rounded-xl" />
      <p className="flex-1 text-sm leading-snug">
        <strong className="block">GreenDate অ্যাপ হিসেবে ব্যবহার করো</strong>
        {iosHint && !prompt
          ? 'Share বাটন → "Add to Home Screen"'
          : 'হোম স্ক্রিনে ইনস্টল করো, অ্যাপের মতো চলবে'}
      </p>
      {prompt && (
        <button
          type="button"
          onClick={() => {
            sfx.pop()
            void prompt.prompt().then(() => prompt.userChoice).then((c) => {
              if (c.outcome === 'accepted') sfx.success()
              setHidden(true)
            })
          }}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-brand-emerald px-4 py-2.5 text-sm font-bold transition hover:-translate-y-0.5 active:scale-95"
        >
          <Download className="h-4 w-4" aria-hidden /> Install
        </button>
      )}
      <button type="button" onClick={dismiss} aria-label="Dismiss install" className="shrink-0 rounded-full p-1.5 transition hover:bg-white/15 active:scale-90">
        <X className="h-4 w-4" aria-hidden />
      </button>
    </div>
  )
}
