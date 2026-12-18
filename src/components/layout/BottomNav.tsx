import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { CalendarDays, Compass, Home, Lock, MessagesSquare, BookOpen } from 'lucide-react'
import { sfx } from '../../lib/sfx'

const TABS = [
  { label: 'Home', bn: 'হোম', href: '/', icon: Home, center: false },
  { label: 'Explore', bn: 'এক্সপ্লোর', href: '/faculty-reviews', icon: Compass, center: false },
  { label: 'Chat', bn: 'চ্যাট', href: '/matching', icon: MessagesSquare, center: true },
  { label: 'FacultyBook', bn: 'ফ্যাকাল্টিবুক', href: '/faculty-directory', icon: BookOpen, center: false },
  { label: 'Calendar', bn: 'ক্যালেন্ডার', href: '/academic-calendar', icon: CalendarDays, center: false },
] as const

export function chatUnlocked() {
  try {
    return (
      localStorage.getItem('greendate-chat-unlocked') === 'yes' ||
      sessionStorage.getItem('greendate-welcome') === 'seen'
    )
  } catch {
    return true
  }
}

export default function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const [unlocked, setUnlocked] = useState(chatUnlocked)
  const [toast, setToast] = useState(false)
  const [shake, setShake] = useState(false)

  useEffect(() => {
    const check = () => setUnlocked(chatUnlocked())
    const t = setInterval(check, 1000)
    window.addEventListener('greendate-unlock', check)
    return () => {
      clearInterval(t)
      window.removeEventListener('greendate-unlock', check)
    }
  }, [])

  if (location.pathname.startsWith('/chat/')) return null

  return (
    <>
      <div aria-hidden className="h-24 md:hidden" />
      {toast && (
        <div className="gd-pop-in fixed inset-x-4 bottom-28 z-50 mx-auto max-w-sm rounded-3xl bg-brand-deep p-4 text-center text-white shadow-2xl ring-1 ring-brand-emerald/50" role="alert">
          <Lock className="mx-auto h-6 w-6 text-brand-mint" aria-hidden />
          <p className="mt-1 font-bold">চ্যাট এখনো লক 🔒</p>
          <p className="text-sm text-emerald-50/85">আগে ফিচারগুলো দেখে নাও — তারপর চ্যাট আনলক হয়ে যাবে!</p>
        </div>
      )}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {TABS.map((tab) => {
            const active =
              tab.href === '/' ? location.pathname === '/' : location.pathname.startsWith(tab.href)
            const locked = tab.center && !unlocked
            const Icon = tab.icon
            if (tab.center) {
              return (
                <button
                  key={tab.label}
                  type="button"
                  aria-label={locked ? 'Chat locked' : 'Chat'}
                  onClick={() => {
                    if (locked) {
                      sfx.error()
                      setShake(true)
                      setToast(true)
                      setTimeout(() => setShake(false), 500)
                      setTimeout(() => setToast(false), 2600)
                      return
                    }
                    sfx.pop()
                    navigate(tab.href)
                  }}
                  className="relative flex flex-col items-center pb-1.5 pt-0"
                >
                  <span
                    className={`-mt-5 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-xl ring-4 ring-surface transition active:scale-90 ${
                      locked ? 'bg-zinc-600 shadow-zinc-600/30' : 'bg-brand-emerald shadow-brand-emerald/40 hover:-translate-y-0.5'
                    } ${shake ? 'gd-shake' : ''} ${active && !locked ? 'scale-105' : ''}`}
                  >
                    {locked ? <Lock className="h-6 w-6" aria-hidden /> : <Icon className="h-6 w-6" aria-hidden />}
                  </span>
                  <span className={`mt-0.5 text-[11px] font-extrabold ${active ? 'text-brand-emerald' : 'text-muted'}`}>
                    {tab.label}
                  </span>
                </button>
              )
            }
            return (
              <Link
                key={tab.label}
                to={tab.href}
                onClick={() => sfx.click()}
                aria-current={active ? 'page' : undefined}
                className="group flex flex-col items-center gap-0.5 px-1 py-2"
              >
                <span
                  className={`flex h-8 w-12 items-center justify-center rounded-full transition-all duration-300 group-active:scale-90 ${
                    active ? 'bg-brand-emerald/20 text-brand-emerald' : 'text-muted group-hover:-translate-y-0.5 group-hover:text-brand-emerald'
                  }`}
                >
                  <Icon className={`h-5 w-5 transition ${active ? 'scale-110' : ''}`} aria-hidden />
                </span>
                <span className={`text-[11px] font-bold leading-none ${active ? 'text-brand-emerald' : 'text-muted'}`}>
                  {tab.label}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
