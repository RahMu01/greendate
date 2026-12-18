import { Link } from 'react-router-dom'
import ThemeToggle from '../common/ThemeToggle'

const NAV = [
  { label: 'Home', href: '/#top' },
  { label: 'How It Works', href: '/#how' },
  { label: 'Friends', href: '/friends' },
  { label: 'Faculty', href: '/faculty-reviews' },
  { label: 'Profile', href: '/profile' },
  { label: 'Safety', href: '/#safety' },
] as const

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="GreenDate home">
          <img src="/logo.svg" alt="" className="h-10 w-10 rounded-xl" />
          <span className="text-lg font-bold tracking-tight">GreenDate</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-muted md:flex" aria-label="Main">
          {NAV.map((item) => (
            <a key={item.label} href={item.href} className="transition hover:text-brand-emerald">{item.label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a href="/matching" className="rounded-full bg-brand-emerald px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-forest">
            Start Chat
          </a>
        </div>
      </div>
      <nav className="flex gap-4 overflow-x-auto whitespace-nowrap px-4 pb-2.5 text-[13px] font-medium text-muted [scrollbar-width:none] md:hidden" aria-label="Main mobile">
        {NAV.map((item) => (
          <a key={item.label} href={item.href} className="transition hover:text-brand-emerald">{item.label}</a>
        ))}
      </nav>
    </header>
  )
}
