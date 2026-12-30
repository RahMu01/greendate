import {
  BookOpen,
  Bus,
  Bot,
  CalendarDays,
  Calculator,
  Compass,
  Eye,
  FileText,
  GraduationCap,
  HeartHandshake,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { sfx } from '../lib/sfx'

const FEATURES = [
  { icon: Bus, title: 'Transport', bn: 'বাসের route, time ও live bus', href: '/transport', grad: 'from-emerald-500 to-lime-400', hot: 'NEW' },
  { icon: FileText, title: 'CoverPage', bn: 'কভার পেজ বানাও, প্রিন্টে পাঠাও', href: '/cover-page', grad: 'from-emerald-600 to-green-400', hot: 'NEW' },
  { icon: BookOpen, title: 'FacultyBook', bn: 'রুম, ডেস্ক, ইমেইল', href: '/faculty-directory', grad: 'from-green-500 to-emerald-400', hot: 'HOT' },
  { icon: CalendarDays, title: 'Academic Calendar', bn: 'পরীক্ষা ও ছুটির তারিখ', href: '/academic-calendar', grad: 'from-sky-500 to-indigo-500', hot: 'HOT' },
  { icon: Calculator, title: 'CGPA Calculator', bn: 'GPA/CGPA হিসাব করো', href: '/cgpa', grad: 'from-orange-500 to-amber-400', hot: 'HOT' },
  { icon: GraduationCap, title: 'Faculty Review', bn: 'স্যার/ম্যাম কেমন পড়ান?', href: '/faculty-reviews', grad: 'from-amber-500 to-rose-500', hot: 'HOT' },
  { icon: MessagesSquare, title: 'Anonymous Chat', bn: 'নাম ছাড়াই আড্ডা', href: '/matching', grad: 'from-emerald-500 to-teal-400', hot: '' },
  { icon: Bot, title: 'GreenBot', bn: 'কেউ না থাকলে বট আছে', href: '/bot', grad: 'from-violet-500 to-fuchsia-500', hot: '' },
  { icon: HeartHandshake, title: 'Friends', bn: 'তোমার কানেকশনগুলো', href: '/friends', grad: 'from-pink-500 to-rose-400', hot: '' },
  { icon: Eye, title: 'Reveal Identity', bn: 'ইচ্ছা হলে পরিচয় দাও', href: '/profile', grad: 'from-cyan-500 to-sky-400', hot: '' },
  { icon: ShieldCheck, title: 'Safety', bn: 'Report · Block · Safe', href: '/safety', grad: 'from-teal-500 to-green-400', hot: '' },
] as const

export default function ExplorePage() {
  return (
    <div className="flex min-h-svh flex-col bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="text-center">
          <Compass className="gd-icon-pop mx-auto h-12 w-12 text-brand-emerald" aria-hidden />
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Explore <span className="text-brand-emerald">GreenDate</span>
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">
            সব ফিচার এক জায়গায় — যেটা দরকার, সেটায় ট্যাপ করো ✨
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <a
              key={f.title}
              href={f.href}
              onClick={() => sfx.pop()}
              style={{ animationDelay: `${i * 110}ms` }}
              className={`${i % 2 === 0 ? 'gd-fly-left' : 'gd-fly-right'} ${f.hot ? 'gd-border-flow gd-important' : ''} group relative overflow-hidden rounded-[1.75rem] bg-card p-5 text-center ring-1 ring-line transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-2xl hover:shadow-brand-emerald/20 active:scale-95`}
            >
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent ${f.hot ? 'gd-shine' : '-translate-x-full transition-transform duration-700 group-hover:translate-x-[260%]'}`}
              />
              {f.hot && (
                <span className="gd-badge-bounce absolute right-3 top-3 z-10 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white shadow-lg">
                  ⭐ {f.hot}
                </span>
              )}
              <span
                className={`relative mx-auto flex h-16 w-16 items-center justify-center rounded-[1.35rem] bg-gradient-to-br ${f.grad} text-white shadow-lg transition duration-300 group-hover:scale-110 group-hover:-rotate-6`}
              >
                <f.icon className={`${f.hot ? 'gd-icon-pop' : ''} h-8 w-8`} aria-hidden />
              </span>
              <span className="relative mt-3 block font-extrabold leading-tight group-hover:text-brand-emerald">
                {f.title}
              </span>
              <span className="relative mt-1 block text-xs leading-snug text-muted">{f.bn}</span>
            </a>
          ))}

          <div
            style={{ animationDelay: `${FEATURES.length * 110}ms` }}
            className="gd-fly-right flex flex-col items-center justify-center rounded-[1.75rem] border-2 border-dashed border-line p-5 text-center"
          >
            <Sparkles className="gd-icon-pop h-8 w-8 text-brand-emerald" aria-hidden />
            <span className="mt-2 font-extrabold">আরও আসছে…</span>
            <span className="mt-1 text-xs text-muted">More features coming soon</span>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
