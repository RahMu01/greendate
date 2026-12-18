import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowRight, X } from 'lucide-react'
import { sfx } from '../../lib/sfx'

type Slide = {
  emoji: string
  kicker: string
  title: string
  body: string
  cta: string
  href: string
  grad: string
}

const SLIDES: Slide[] = [
  {
    emoji: '🎭',
    kicker: 'অ্যানোনিমাস চ্যাট',
    title: 'নাম ছাড়াই\nআড্ডা শুরু!',
    body: 'পরিচয় গোপন রেখে অপরিচিত GUB শিক্ষার্থীর সাথে র‍্যান্ডম চ্যাট। কোনো অ্যাকাউন্ট লাগবে না, স্টুডেন্ট আইডিও না!',
    cta: 'চ্যাট শুরু করো',
    href: '/matching',
    grad: 'from-emerald-600 via-emerald-500 to-teal-400',
  },
  {
    emoji: '⭐',
    kicker: 'ফ্যাকাল্টি রিভিউ',
    title: 'স্যার/ম্যাম\nকেমন পড়ান?',
    body: '১৫৯ জন GUB শিক্ষকের অ্যানোনিমাস রিভিউ — পড়ানো, ব্যবহার, খাতা দেখা, আবার কোর্স নেবে কিনা। সব বাংলায়!',
    cta: 'রিভিউ দেখো',
    href: '/faculty-reviews',
    grad: 'from-amber-500 via-orange-500 to-rose-500',
  },
  {
    emoji: '📅',
    kicker: 'একাডেমিক ক্যালেন্ডার ২০২৭',
    title: 'পরীক্ষা কবে?\nছুটি কবে?',
    body: 'ক্লাস শুরু, মিড-টার্ম, ফাইনাল, পেমেন্টের শেষ তারিখ — countdown সহ সব তারিখ এক জায়গায়।',
    cta: 'ক্যালেন্ডার খোলো',
    href: '/academic-calendar',
    grad: 'from-sky-600 via-blue-500 to-indigo-500',
  },
  {
    emoji: '🦉',
    kicker: 'গ্রিনবট',
    title: 'কেউ অনলাইনে\nনা থাকলে?',
    body: 'অপেক্ষার সময় আমাদের বট GreenBot-এর সাথে আড্ডা দাও। সে বট — আসল শিক্ষার্থী সেজে থাকে না!',
    cta: 'বটের সাথে চ্যাট',
    href: '/bot',
    grad: 'from-violet-600 via-purple-500 to-fuchsia-500',
  },
  {
    emoji: '💚',
    kicker: 'পরিচয় প্রকাশ ও বন্ধুত্ব',
    title: 'ভালো লাগলে\nপরিচয় দাও!',
    body: 'ইচ্ছা হলে নিজের পছন্দের তথ্য শেয়ার করো, বন্ধু হও। দুই পক্ষের সম্মতি ছাড়া কিছুই প্রকাশ হয় না।',
    cta: 'প্রোফাইল দেখো',
    href: '/profile',
    grad: 'from-pink-600 via-rose-500 to-red-400',
  },
  {
    emoji: '🛡️',
    kicker: 'নিরাপত্তা',
    title: 'Report · Block\nনিরাপদ আড্ডা',
    body: 'খারাপ আচরণ দেখলেই রিপোর্ট আর ব্লক। তোমার পরিচয় সবসময় তোমার নিয়ন্ত্রণে।',
    cta: 'নিরাপত্তা জানো',
    href: '/safety',
    grad: 'from-teal-600 via-emerald-500 to-green-400',
  },
]

const MASCOTS = ['🐼', '🦉', '🐱', '🦊', '🐰', '🐨', '🐧', '🐯']

export default function WelcomeIntro() {
  const [phase, setPhase] = useState<'intro' | 'slides' | 'done'>('done')
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    try {
      if (sessionStorage.getItem('greendate-welcome') === 'seen') return
    } catch {
      /* ignore */
    }
    setPhase('intro')
    const t = setTimeout(() => setPhase('slides'), 2400)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (phase === 'done') return
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [phase])

  function close() {
    try {
      sessionStorage.setItem('greendate-welcome', 'seen')
      localStorage.setItem('greendate-chat-unlocked', 'yes')
      window.dispatchEvent(new Event('greendate-unlock'))
    } catch {
      /* ignore */
    }
    setPhase('done')
  }

  if (phase === 'done') return null

  const s = SLIDES[slide]

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Welcome to GreenDate">
      {phase === 'intro' && (
        <button type="button" onClick={() => setPhase('slides')} className="text-center" aria-label="Skip intro">
          <span className="gd-pop-in mx-auto flex h-24 w-24 items-center justify-center rounded-[2rem] bg-brand-emerald shadow-2xl shadow-brand-emerald/40">
            <img src="/logo.svg" alt="" className="h-16 w-16" />
          </span>
          <span className="mt-5 block text-5xl font-extrabold tracking-tight text-white">
            {'GreenDate'.split('').map((ch, i) => (
              <span key={i} className="gd-letter inline-block" style={{ animationDelay: `${200 + i * 70}ms` }}>
                {ch}
              </span>
            ))}
          </span>
          <span className="gd-fade-up mt-2 block text-sm font-semibold text-brand-mint" style={{ animationDelay: '900ms' }}>
            Strangers Today. Connections Tomorrow. 🌿
          </span>
          <span className="mt-6 flex justify-center gap-2 text-3xl" aria-hidden>
            {MASCOTS.map((m, i) => (
              <span key={m} className="gd-bounce-in inline-block" style={{ animationDelay: `${1000 + i * 110}ms` }}>
                {m}
              </span>
            ))}
          </span>
          <span className="gd-fade-up mt-8 block text-xs text-white/60" style={{ animationDelay: '1600ms' }}>
            Tap to continue · এগিয়ে যেতে ট্যাপ করো
          </span>
        </button>
      )}

      {phase === 'slides' && (
        <div key={slide} className="gd-pop-in relative w-full max-w-md overflow-hidden rounded-[2rem] bg-surface shadow-2xl ring-1 ring-line">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-3 top-3 z-10 rounded-full bg-black/30 p-2 text-white transition hover:rotate-90 hover:bg-black/50 active:scale-90"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
          <div className={`relative overflow-hidden bg-gradient-to-br ${s.grad} px-6 pb-8 pt-10 text-center text-white`}>
            <span aria-hidden className="gd-float absolute -left-4 top-4 text-5xl opacity-30">{s.emoji}</span>
            <span aria-hidden className="gd-float absolute -right-3 bottom-3 text-6xl opacity-25" style={{ animationDelay: '600ms' }}>{s.emoji}</span>
            <span className="gd-bounce-in block text-7xl drop-shadow-xl" aria-hidden>{s.emoji}</span>
            <p className="mt-3 text-xs font-extrabold uppercase tracking-widest text-white/85">{s.kicker}</p>
            <h2 className="mt-1 whitespace-pre-line text-4xl font-extrabold leading-tight drop-shadow">{s.title}</h2>
          </div>
          <div className="px-6 py-5 text-center">
            <p className="leading-relaxed text-muted">{s.body}</p>
            <div className="mt-5 flex items-center justify-center gap-1.5" aria-hidden>
              {SLIDES.map((_, i) => (
                <span
                  key={i}
                  className={`h-2 rounded-full transition-all duration-300 ${i === slide ? 'w-7 bg-brand-emerald' : 'w-2 bg-line'}`}
                />
              ))}
            </div>
            <div className="mt-5 flex gap-2">
              <a
                href={s.href}
                onClick={() => sfx.pop()}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-emerald px-5 py-3 font-bold text-white shadow-lg shadow-brand-emerald/30 transition hover:-translate-y-0.5 active:scale-95"
              >
                {s.cta} <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
              {slide < SLIDES.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    sfx.click()
                    setSlide(slide + 1)
                  }}
                  className="rounded-full px-5 py-3 font-bold ring-1 ring-line transition hover:ring-brand-emerald active:scale-95"
                >
                  পরেরটা →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    sfx.success()
                    close()
                  }}
                  className="rounded-full px-5 py-3 font-bold ring-1 ring-line transition hover:ring-brand-emerald active:scale-95"
                >
                  শুরু করি! 🎉
                </button>
              )}
            </div>
            <button type="button" onClick={close} className="mt-3 text-sm font-semibold text-muted transition hover:text-ink">
              Skip · বাদ দাও
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  )
}
