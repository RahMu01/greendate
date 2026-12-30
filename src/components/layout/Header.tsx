import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import {
  Bot,
  Bus,
  CalendarDays,
  GraduationCap,
  HeartHandshake,
  Home,
  Menu,
  MessagesSquare,
  ScrollText,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  Volume2,
  VolumeX,
  X,
  Calculator,
  FileText,
} from 'lucide-react'
import ThemeToggle from '../common/ThemeToggle'
import { useOnlineCount } from '../../lib/presence'
import { setSfxEnabled, sfx, sfxEnabled } from '../../lib/sfx'

const MENU = [
  {
    heading: 'Chat',
    items: [
      { label: 'Start Chat', desc: 'Meet an anonymous stranger', href: '/matching', icon: MessagesSquare },
      { label: 'GreenBot', desc: 'Chat with our bot while you wait', href: '/bot', icon: Bot },
    ],
  },
  {
    heading: 'Explore',
    items: [
      { label: 'Transport', desc: 'বাসের route, time ও live bus', href: '/transport', icon: Bus },
      { label: 'Faculty Review', desc: '159 GUB teachers, anonymous stars', href: '/faculty-reviews', icon: GraduationCap },
      { label: 'Academic Calendar', desc: 'Classes, exams, holidays 2027', href: '/academic-calendar', icon: CalendarDays },
      { label: 'FacultyBook', desc: 'Select a name · room, desk, email', href: '/faculty-directory', icon: Users },
      { label: 'CGPA Calculator', desc: 'GPA / CGPA হিসাব করো', href: '/cgpa', icon: Calculator },
      { label: 'CoverPage', desc: 'Lab · Assignment · Project কভার পেজ', href: '/cover-page', icon: FileText },
      { label: 'Friends', desc: 'People you connected with', href: '/friends', icon: HeartHandshake },
      { label: 'Profile', desc: 'Your mascot & private identity', href: '/profile', icon: UserRound },
    ],
  },
  {
    heading: 'Learn',
    items: [
      { label: 'Home', desc: 'Back to the start', href: '/', icon: Home },
      { label: 'How It Works', desc: 'The whole journey in 4 steps', href: '/#how', icon: Sparkles },
      { label: 'Safety', desc: 'Report, block, stay kind', href: '/safety', icon: ShieldCheck },
      { label: 'Privacy & Terms', desc: 'What we keep and why', href: '/privacy', icon: ScrollText },
    ],
  },
] as const

export default function Header() {
  const [open, setOpen] = useState(false)
  const [sound, setSound] = useState(sfxEnabled())
  const online = useOnlineCount()
  const location = useLocation()

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open ])

  return (
    <>
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="GreenDate home">
          <img src="/logo.svg" alt="" className="h-10 w-10 rounded-xl" />
          <span className="text-base font-bold tracking-tight sm:text-lg">GreenDate</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {[
            ['Home', '/'],
            ['Explore', '/explore'],
            ['FacultyBook', '/faculty-directory'],
            ['Calendar', '/academic-calendar'],
            ['GreenBot', '/bot'],
            ['Friends', '/friends'],
          ].map(([label, href]) => {
            const active = href === '/' ? location.pathname === '/' : location.pathname.startsWith(href)
            return (
              <a
                key={href}
                href={href}
                onClick={() => sfx.click()}
                className={`rounded-full px-3.5 py-2 text-sm font-bold transition hover:-translate-y-0.5 hover:text-brand-emerald active:scale-95 ${
                  active ? 'bg-brand-emerald/15 text-brand-emerald ring-1 ring-brand-emerald/30' : 'text-muted'
                }`}
              >
                {label}
              </a>
            )
          })}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href="/matching"
            className="whitespace-nowrap rounded-full bg-brand-emerald px-3 py-2 text-sm font-semibold text-white shadow-lg sm:px-4 shadow-brand-emerald/25 transition hover:-translate-y-0.5 hover:bg-brand-forest active:translate-y-0"
          >
            Start Chat
          </a>
          <button
            type="button"
            onClick={() => { sfx.pop(); setOpen(true) }}
            aria-label="Open menu"
            aria-expanded={open}
            className="rounded-full p-2.5 ring-1 ring-line transition hover:rotate-3 hover:ring-brand-emerald active:scale-95"
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      {/* Slide-in menu (mounted only when open, so it can never peek/overflow) */}
      {open &&
        createPortal(
          <div className="fixed inset-0 z-50">
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="gd-fade-in absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <nav
          aria-label="Main menu"
          className="gd-slide-in absolute right-0 top-0 flex h-full w-[85vw] max-w-sm flex-col overflow-y-auto bg-surface shadow-2xl ring-1 ring-line"
        >
          <div className="flex items-center justify-between px-5 py-4">
            <span className="flex items-center gap-2.5">
              <img src="/logo.svg" alt="" className="h-9 w-9 rounded-xl" />
              <span className="font-bold tracking-tight">GreenDate Menu</span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="rounded-full p-2 ring-1 ring-line transition hover:rotate-90 hover:ring-red-400"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <div className="flex-1 px-4 pb-6">
            {MENU.map((group, gi) => (
              <div key={group.heading} className="mt-4">
                <p className="px-2 text-[11px] font-bold uppercase tracking-widest text-muted">
                  {group.heading}
                </p>
                <div className="mt-2 space-y-1.5">
                  {group.items.map((item, i) => (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      style={{ animationDelay: `${gi * 90 + i * 50}ms` }}
                      className={`gd-fade-up group flex items-center gap-3 rounded-2xl bg-card px-3.5 py-3 ring-1 ring-line transition-all duration-300 hover:-translate-y-0.5 hover:ring-brand-emerald hover:shadow-lg hover:shadow-brand-emerald/10 active:scale-[0.98] ${location.pathname === item.href ? 'ring-brand-emerald' : ''}`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-emerald/15 text-brand-emerald transition group-hover:scale-110 group-hover:-rotate-6">
                        <item.icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span>
                        <span className="block font-semibold leading-tight">{item.label}</span>
                        <span className="block text-xs text-muted">{item.desc}</span>
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
            <div className="mt-6 flex items-center justify-between gap-2 px-2">
              <p className="text-xs leading-relaxed text-muted">
                Strangers Today. Connections Tomorrow. 🌿
                {online !== null && (
                  <span className="mt-1 flex items-center gap-1.5 font-semibold">
                    <span className="gd-pulse-dot h-2 w-2 rounded-full bg-brand-emerald" aria-hidden />
                    {online} online now
                  </span>
                )}
              </p>
              <button
                type="button"
                aria-label={sound ? 'Turn sound effects off' : 'Turn sound effects on'}
                onClick={() => {
                  const next = !sound
                  setSound(next)
                  setSfxEnabled(next)
                  if (next) sfx.pop()
                }}
                className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ring-1 ring-line transition hover:ring-brand-emerald active:scale-95"
              >
                {sound ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4 text-muted" aria-hidden />}
                {sound ? 'Sound on' : 'Sound off'}
              </button>
            </div>
          </div>
          </nav>
          </div>,
          document.body,
        )}
    </header>
      <div aria-hidden className="h-[calc(4rem+env(safe-area-inset-top))] shrink-0" />
    </>
  )
}
