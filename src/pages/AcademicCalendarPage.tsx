import { useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  GraduationCap,
  PartyPopper,
  Search,
  Sparkles,
  Timer,
  Trophy,
  Wallet,
} from 'lucide-react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import {
  CAL_EVENTS,
  CALENDAR_SOURCE,
  HOLIDAYS_2027,
  SEMESTERS,
  type CalCategory,
  type CalEvent,
} from '../data/academicCalendar'

const CATS: Record<CalCategory, { label: string; bn: string; icon: typeof BookOpen; cls: string; dot: string }> = {
  class: { label: 'Classes', bn: 'ক্লাস', icon: BookOpen, cls: 'bg-emerald-500/15 text-emerald-500 ring-emerald-500/30', dot: 'bg-emerald-400' },
  exam: { label: 'Exams', bn: 'পরীক্ষা', icon: ClipboardList, cls: 'bg-rose-500/15 text-rose-400 ring-rose-500/30', dot: 'bg-rose-400' },
  payment: { label: 'Payments', bn: 'পেমেন্ট', icon: Wallet, cls: 'bg-amber-500/15 text-amber-400 ring-amber-500/30', dot: 'bg-amber-400' },
  registration: { label: 'Registration', bn: 'রেজিস্ট্রেশন', icon: GraduationCap, cls: 'bg-sky-500/15 text-sky-400 ring-sky-500/30', dot: 'bg-sky-400' },
  holiday: { label: 'Holidays', bn: 'ছুটি', icon: PartyPopper, cls: 'bg-violet-500/15 text-violet-400 ring-violet-500/30', dot: 'bg-violet-400' },
  study: { label: 'Study', bn: 'পড়ার দিন', icon: Timer, cls: 'bg-teal-500/15 text-teal-400 ring-teal-500/30', dot: 'bg-teal-400' },
  result: { label: 'Results', bn: 'রেজাল্ট', icon: Trophy, cls: 'bg-yellow-500/15 text-yellow-400 ring-yellow-500/30', dot: 'bg-yellow-400' },
  event: { label: 'Events', bn: 'ইভেন্ট', icon: Sparkles, cls: 'bg-pink-500/15 text-pink-400 ring-pink-500/30', dot: 'bg-pink-400' },
}

const day = (s: string) => new Date(`${s}T00:00:00`)
const keyOf = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fmt = (s: string) =>
  day(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const fmtShort = (s: string) => day(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
const range = (e: { start: string; end: string }) =>
  e.start === e.end ? fmt(e.start) : `${fmtShort(e.start)} – ${fmt(e.end)}`

function status(e: CalEvent, today: Date) {
  if (today > day(e.end)) return 'done'
  if (today >= day(e.start)) return 'ongoing'
  return 'upcoming'
}

export default function AcademicCalendarPage() {
  const [semester, setSemester] = useState<string>('Spring 2027')
  const [cat, setCat] = useState<CalCategory | 'all'>('all')
  const [query, setQuery] = useState('')
  const [now, setNow] = useState(() => new Date())
  const [month, setMonth] = useState(() => new Date(2027, 0, 1))
  const [picked, setPicked] = useState<string | null>(null)

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])

  const today = useMemo(() => new Date(now.getFullYear(), now.getMonth(), now.getDate()), [now])
  const next = useMemo(
    () => CAL_EVENTS.find((e) => day(e.end) >= today),
    [today],
  )
  const daysToNext = next
    ? Math.max(0, Math.round((day(next.start).getTime() - today.getTime()) / 86_400_000))
    : 0

  const events = useMemo(
    () =>
      CAL_EVENTS.filter(
        (e) =>
          e.semester === semester &&
          (cat === 'all' || e.category === cat) &&
          e.title.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [semester, cat, query],
  )

  const milestones = useMemo(() => {
    const sem = CAL_EVENTS.filter((e) => e.semester === semester)
    const find = (t: string) => sem.find((e) => e.title === t)
    return [
      { label: 'Classes Begin', bn: 'ক্লাস শুরু', e: sem.find((e) => e.title.startsWith('Commencement of Classes') && !e.title.includes('after')) },
      { label: 'Mid-term Exam', bn: 'মিড-টার্ম', e: find('Mid-term Exam') },
      { label: 'Final Exam', bn: 'ফাইনাল', e: find('Final Exam') },
      { label: 'Final Results', bn: 'রেজাল্ট', e: find('Publication of Final Results') },
    ].filter((m) => m.e)
  }, [semester])

  const monthEvents = useMemo(() => {
    const map = new Map<string, CalEvent[]>()
    for (const e of CAL_EVENTS) {
      const d = day(e.start)
      const end = day(e.end)
      while (d <= end) {
        const key = keyOf(d)
        map.set(key, [...(map.get(key) ?? []), e])
        d.setDate(d.getDate() + 1)
      }
    }
    return map
  }, [])

  const year = month.getFullYear()
  const mon = month.getMonth()
  const firstDow = new Date(year, mon, 1).getDay()
  const daysInMonth = new Date(year, mon + 1, 0).getDate()
  const pickedEvents = picked ? (monthEvents.get(picked) ?? []) : []

  return (
    <div className="flex min-h-svh flex-col bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="text-center">
          <CalendarDays className="gd-float mx-auto h-11 w-11 text-brand-emerald" aria-hidden />
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Academic Calendar <span className="text-brand-emerald">2027</span>
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Green University of Bangladesh — official calendar (except Law Department).
            ক্লাস, পরীক্ষা, পেমেন্ট, ছুটি — সব এক জায়গায়।
          </p>
          <a
            href={CALENDAR_SOURCE}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-card px-4 py-2 text-xs font-bold ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-brand-emerald"
          >
            <Download className="h-3.5 w-3.5" aria-hidden /> Official PDF (Registrar)
          </a>
        </div>

        {next && (
          <section className="gd-fade-up mx-auto mt-7 max-w-2xl rounded-[2rem] bg-brand-deep p-6 text-center text-white shadow-2xl shadow-brand-emerald/20">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-mint">
              {status(next, today) === 'ongoing' ? 'Happening now · এখন চলছে' : 'Next up · সামনে আসছে'}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold leading-tight">{next.title}</h2>
            <p className="mt-1 text-sm text-emerald-50/85">
              {next.semester} · {range(next)}
            </p>
            <p className="mt-4 text-5xl font-extrabold tabular-nums">
              {status(next, today) === 'ongoing' ? '🎉' : daysToNext}
              {status(next, today) !== 'ongoing' && (
                <span className="ml-2 text-base font-semibold text-brand-mint">
                  {daysToNext === 1 ? 'day left · আর ১ দিন' : 'days left · দিন বাকি'}
                </span>
              )}
            </p>
          </section>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Semester">
          {SEMESTERS.map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={semester === s}
              onClick={() => {
                setSemester(s)
                setPicked(null)
                setMonth(new Date(s === 'Spring 2027' ? 2027 : 2027, s === 'Spring 2027' ? 0 : s === 'Summer 2027' ? 5 : 8, 1))
              }}
              className={`rounded-full px-5 py-2.5 text-sm font-bold ring-1 transition hover:-translate-y-0.5 active:scale-95 ${
                semester === s
                  ? 'bg-brand-emerald text-white shadow-lg shadow-brand-emerald/30 ring-brand-emerald'
                  : 'bg-card ring-line hover:ring-brand-emerald'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {milestones.map((m, i) => (
            <article
              key={m.label}
              style={{ animationDelay: `${i * 80}ms` }}
              className="gd-fade-up group rounded-3xl bg-card p-4 text-center ring-1 ring-line transition hover:-translate-y-1 hover:ring-brand-emerald hover:shadow-xl hover:shadow-brand-emerald/10"
            >
              <p className="text-[11px] font-bold uppercase tracking-widest text-muted">{m.label}</p>
              <p className="text-xs text-brand-emerald">{m.bn}</p>
              <p className="mt-2 font-extrabold leading-snug">{m.e && range(m.e)}</p>
              {m.e && status(m.e, today) === 'upcoming' && (
                <p className="mt-1 text-xs text-muted">
                  in {Math.round((day(m.e.start).getTime() - today.getTime()) / 86_400_000)} days
                </p>
              )}
              {m.e && status(m.e, today) === 'ongoing' && (
                <p className="mt-1 text-xs font-bold text-brand-emerald">● ongoing</p>
              )}
            </article>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <section aria-label="Events timeline">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="flex flex-1 items-center gap-2 rounded-full bg-card px-4 py-2.5 gd-glow ring-1 ring-brand-emerald/50 focus-within:ring-2 focus-within:ring-brand-emerald">
                <Search className="h-4 w-4 text-muted" aria-hidden />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search event… যেমন Final Exam, Eid, Payment"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </label>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setCat('all')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold ring-1 transition active:scale-95 ${cat === 'all' ? 'bg-brand-emerald text-white ring-brand-emerald' : 'bg-card ring-line hover:ring-brand-emerald'}`}
              >
                All · সব
              </button>
              {(Object.keys(CATS) as CalCategory[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(cat === c ? 'all' : c)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold ring-1 transition active:scale-95 ${cat === c ? 'bg-brand-emerald text-white ring-brand-emerald' : 'bg-card ring-line hover:ring-brand-emerald'}`}
                >
                  {CATS[c].label} · {CATS[c].bn}
                </button>
              ))}
            </div>

            <ol className="relative mt-6 space-y-3 border-l-2 border-line pl-5">
              {events.map((e, i) => {
                const st = status(e, today)
                const c = CATS[e.category]
                return (
                  <li key={`${e.start}-${e.title}`} style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }} className="gd-fade-up relative">
                    <span className={`absolute -left-[27px] top-4 h-3 w-3 rounded-full ring-4 ring-surface ${c.dot} ${st === 'ongoing' ? 'gd-pulse-dot' : ''}`} aria-hidden />
                    <article
                      className={`group flex items-start gap-3 rounded-3xl bg-card p-4 ring-1 transition hover:-translate-y-0.5 hover:shadow-lg ${
                        st === 'ongoing' ? 'ring-brand-emerald shadow-lg shadow-brand-emerald/15' : 'ring-line hover:ring-brand-emerald'
                      } ${st === 'done' ? 'opacity-55' : ''}`}
                    >
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 transition group-hover:scale-110 group-hover:-rotate-6 ${c.cls}`}>
                        <c.icon className="h-5 w-5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold leading-snug">{e.title}</h3>
                        <p className="mt-0.5 text-sm text-muted">
                          {range(e)} · {day(e.start).toLocaleDateString('en-GB', { weekday: 'short' })}
                          {e.start !== e.end && ` – ${day(e.end).toLocaleDateString('en-GB', { weekday: 'short' })}`}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${
                          st === 'ongoing'
                            ? 'bg-brand-emerald text-white'
                            : st === 'done'
                              ? 'bg-surface text-muted ring-1 ring-line'
                              : 'bg-brand-emerald/15 text-brand-emerald'
                        }`}
                      >
                        {st === 'ongoing' ? 'Now' : st === 'done' ? 'Done' : `${Math.round((day(e.start).getTime() - today.getTime()) / 86_400_000)}d`}
                      </span>
                    </article>
                  </li>
                )
              })}
              {events.length === 0 && (
                <li className="py-8 text-center text-muted">কোনো ইভেন্ট পাওয়া যায়নি। Try another search.</li>
              )}
            </ol>
          </section>

          <aside className="space-y-6">
            <section className="rounded-3xl bg-card p-4 ring-1 ring-line" aria-label="Month view">
              <div className="flex items-center justify-between">
                <button type="button" aria-label="Previous month" onClick={() => { setMonth(new Date(year, mon - 1, 1)); setPicked(null) }} className="rounded-full p-2 ring-1 ring-line transition hover:ring-brand-emerald active:scale-90">
                  <ChevronLeft className="h-4 w-4" aria-hidden />
                </button>
                <h2 className="font-extrabold">
                  {month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                </h2>
                <button type="button" aria-label="Next month" onClick={() => { setMonth(new Date(year, mon + 1, 1)); setPicked(null) }} className="rounded-full p-2 ring-1 ring-line transition hover:ring-brand-emerald active:scale-90">
                  <ChevronRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
              <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-muted">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {Array.from({ length: firstDow }).map((_, i) => (
                  <span key={`x${i}`} />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => {
                  const key = `${year}-${String(mon + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
                  const evs = monthEvents.get(key) ?? []
                  const isToday = key === keyOf(today)
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPicked(picked === key ? null : key)}
                      aria-label={`${fmt(key)}${evs.length ? `, ${evs.length} events` : ''}`}
                      className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm font-semibold transition hover:scale-110 active:scale-95 ${
                        picked === key
                          ? 'bg-brand-emerald text-white'
                          : isToday
                            ? 'ring-2 ring-brand-emerald'
                            : evs.length
                              ? 'bg-brand-emerald/10'
                              : ''
                      }`}
                    >
                      {d}
                      {evs.length > 0 && (
                        <span className="mt-0.5 flex gap-0.5">
                          {[...new Set(evs.map((e) => e.category))].slice(0, 3).map((c) => (
                            <span key={c} className={`h-1 w-1 rounded-full ${picked === key ? 'bg-white' : CATS[c].dot}`} />
                          ))}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
              {picked && (
                <div className="gd-fade-up mt-3 rounded-2xl bg-surface p-3 ring-1 ring-line">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">{fmt(picked)}</p>
                  {pickedEvents.length === 0 && <p className="mt-1 text-sm text-muted">No events · কোনো ইভেন্ট নেই</p>}
                  {pickedEvents.map((e) => (
                    <p key={e.title} className="mt-1.5 flex items-center gap-2 text-sm">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${CATS[e.category].dot}`} aria-hidden />
                      <span>
                        <strong>{e.title}</strong>
                        <span className="block text-xs text-muted">{e.semester} · {range(e)}</span>
                      </span>
                    </p>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xs text-muted">Tap any date to see its events. Every Thursday is the University Day Off.</p>
            </section>

            <section className="rounded-3xl bg-card p-4 ring-1 ring-line" aria-label="Government holidays 2027">
              <h2 className="flex items-center gap-2 font-extrabold">
                <PartyPopper className="h-5 w-5 text-violet-400" aria-hidden /> Govt Holidays 2027
              </h2>
              <ul className="mt-3 space-y-2">
                {HOLIDAYS_2027.map((h) => (
                  <li key={`${h.start}-${h.title}`} className="flex items-start justify-between gap-3 text-sm">
                    <span className={today > day(h.end) ? 'text-muted line-through' : ''}>{h.title}</span>
                    <span className="shrink-0 font-semibold text-muted">{range(h)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                * Subject to moon sighting · ** Tentative dates · *** University remains open to observe the National Day.
              </p>
            </section>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  )
}
