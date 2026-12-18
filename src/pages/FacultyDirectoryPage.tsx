import { useMemo, useState } from 'react'
import { BookOpen, Building2, ChevronDown, Hash, Mail, MapPin, Search, Star, Users } from 'lucide-react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { COURSE_COORDINATORS, CSE_DIRECTORY } from '../data/facultyDirectory'
import { sfx } from '../lib/sfx'

function initials(name: string) {
  const parts = name
    .replace(/\b(mr|ms|mrs|dr|prof|md|most|mst)\.?/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase()
}

export default function FacultyDirectoryPage() {
  const [tab, setTab] = useState<'cse' | 'courses'>('cse')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(CSE_DIRECTORY[0])
  const [course, setCourse] = useState(COURSE_COORDINATORS[0])

  const filtered = useMemo(
    () =>
      CSE_DIRECTORY.filter((p) =>
        `${p.name} ${p.code} ${p.designation}`.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  )

  return (
    <div className="flex min-h-svh flex-col bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="text-center">
          <Users className="gd-float mx-auto h-11 w-11 text-brand-emerald" aria-hidden />
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Faculty<span className="text-brand-emerald">Book</span> 📖
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">
            CSE Faculty list — Fall 2026. নাম সিলেক্ট করো, রুম নম্বর, ডেস্ক আর অফিসিয়াল ইমেইল দেখো।
          </p>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          {(
            [
              ['cse', 'CSE Faculty & Staff'],
              ['courses', 'Non-CSE Course Coordinators'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                sfx.click()
                setTab(key)
              }}
              className={`rounded-full px-5 py-2.5 text-sm font-bold ring-1 transition hover:-translate-y-0.5 active:scale-95 ${
                tab === key
                  ? 'bg-brand-emerald text-white shadow-lg shadow-brand-emerald/30 ring-brand-emerald'
                  : 'bg-card ring-line hover:ring-brand-emerald'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'cse' && (
          <>
            <div className="mx-auto mt-6 max-w-2xl">
              <label className="block text-sm font-bold" htmlFor="faculty-select">
                Select a name · নাম সিলেক্ট করো
              </label>
              <div className="relative mt-2">
                <select
                  id="faculty-select"
                  value={selected.name}
                  onChange={(e) => {
                    const p = CSE_DIRECTORY.find((x) => x.name === e.target.value)
                    if (p) {
                      sfx.pop()
                      setSelected(p)
                    }
                  }}
                  className="w-full gd-glow appearance-none rounded-full bg-card px-5 py-3.5 pr-12 font-semibold ring-1 ring-brand-emerald/50 outline-none transition focus:ring-2 focus:ring-brand-emerald"
                >
                  {CSE_DIRECTORY.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                      {p.code ? ` (${p.code})` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-emerald" aria-hidden />
              </div>
            </div>

            <article key={selected.name} className="gd-pop-in group relative mx-auto mt-6 max-w-2xl overflow-hidden rounded-[2rem] bg-card p-6 ring-1 ring-line transition hover:ring-brand-emerald hover:shadow-2xl hover:shadow-brand-emerald/15 sm:p-8">
              <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-emerald/15 blur-2xl transition group-hover:scale-150" />
              <div className="relative flex flex-col items-center text-center">
                <span className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-deep text-3xl font-extrabold text-brand-mint ring-4 ring-brand-emerald/40 transition duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  {initials(selected.name)}
                </span>
                <h2 className="mt-4 text-2xl font-extrabold leading-tight">{selected.name}</h2>
                <p className="mt-1 font-semibold text-brand-emerald">{selected.designation}</p>
                <div className="mt-5 grid w-full gap-2.5 text-left sm:grid-cols-3">
                  <p className="flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 ring-1 ring-line">
                    <Hash className="h-4 w-4 shrink-0 text-brand-emerald" aria-hidden />
                    <span className="text-sm"><strong className="block text-xs uppercase text-muted">Code</strong>{selected.code || '—'}</span>
                  </p>
                  <p className="flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 ring-1 ring-line">
                    <MapPin className="h-4 w-4 shrink-0 text-brand-emerald" aria-hidden />
                    <span className="text-sm"><strong className="block text-xs uppercase text-muted">Room</strong>{selected.room || '—'}</span>
                  </p>
                  <p className="flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 ring-1 ring-line">
                    <Building2 className="h-4 w-4 shrink-0 text-brand-emerald" aria-hidden />
                    <span className="text-sm"><strong className="block text-xs uppercase text-muted">Desk</strong>{selected.desk || '—'}</span>
                  </p>
                </div>
                {selected.emails.length > 0 && (
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {selected.emails.map((e) => (
                      <a
                        key={e}
                        href={`mailto:${e}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-brand-emerald/15 max-w-full break-all px-4 py-2 text-sm font-bold text-brand-emerald ring-1 ring-brand-emerald/30 transition hover:-translate-y-0.5 hover:bg-brand-emerald hover:text-white active:scale-95"
                      >
                        <Mail className="h-4 w-4" aria-hidden /> {e}
                      </a>
                    ))}
                  </div>
                )}
                <a
                  href="/faculty-reviews"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-muted transition hover:text-brand-emerald"
                >
                  <Star className="h-4 w-4" aria-hidden /> এই শিক্ষকের রিভিউ দেখো / দাও
                </a>
              </div>
            </article>

            <label className="mx-auto mt-8 flex max-w-2xl items-center gap-2 rounded-full bg-card px-4 py-2.5 gd-glow ring-1 ring-brand-emerald/50 focus-within:ring-2 focus-within:ring-brand-emerald">
              <Search className="h-4 w-4 text-muted" aria-hidden />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name or code… যেমন SAK, Kabir, Lecturer"
                className="w-full bg-transparent text-sm outline-none"
              />
            </label>
            <p className="mt-2 text-center text-sm text-muted">{filtered.length} people</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p, i) => (
                <button
                  key={p.name}
                  type="button"
                  style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
                  onClick={() => {
                    sfx.pop()
                    setSelected(p)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className={`gd-fade-up group flex w-full min-w-0 items-center gap-3 rounded-3xl bg-card p-4 text-left ring-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-emerald/15 active:scale-95 ${
                    selected.name === p.name ? 'ring-2 ring-brand-emerald' : 'ring-line hover:ring-brand-emerald'
                  }`}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-deep font-extrabold text-brand-mint ring-2 ring-brand-emerald/40 transition group-hover:scale-110 group-hover:-rotate-3">
                    {initials(p.name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-bold group-hover:text-brand-emerald">{p.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {p.designation}
                      {p.room ? ` · Room ${p.room}` : ''}
                    </span>
                  </span>
                  {p.code && (
                    <span className="ml-auto shrink-0 rounded-full bg-brand-emerald/15 px-2 py-0.5 text-[11px] font-extrabold text-brand-emerald">
                      {p.code}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </>
        )}

        {tab === 'courses' && (
          <>
            <div className="mx-auto mt-6 max-w-2xl">
              <label className="block text-sm font-bold" htmlFor="course-select">
                Select a course · কোর্স সিলেক্ট করো
              </label>
              <div className="relative mt-2">
                <select
                  id="course-select"
                  value={course.course}
                  onChange={(e) => {
                    const c = COURSE_COORDINATORS.find((x) => x.course === e.target.value)
                    if (c) {
                      sfx.pop()
                      setCourse(c)
                    }
                  }}
                  className="w-full gd-glow appearance-none rounded-full bg-card px-5 py-3.5 pr-12 font-semibold ring-1 ring-brand-emerald/50 outline-none transition focus:ring-2 focus:ring-brand-emerald"
                >
                  {COURSE_COORDINATORS.map((c) => (
                    <option key={c.course} value={c.course}>
                      {c.course} — {c.title}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-emerald" aria-hidden />
              </div>
            </div>
            <article key={course.course} className="gd-pop-in mx-auto mt-6 max-w-2xl rounded-[2rem] bg-card p-6 text-center ring-1 ring-line transition hover:ring-brand-emerald hover:shadow-2xl hover:shadow-brand-emerald/15 sm:p-8">
              <BookOpen className="mx-auto h-10 w-10 text-brand-emerald" aria-hidden />
              <h2 className="mt-3 text-2xl font-extrabold">{course.course}</h2>
              <p className="mt-1 text-muted">{course.title}</p>
              <p className="mt-4 text-sm uppercase tracking-wide text-muted">Course Coordinator</p>
              <p className="text-xl font-extrabold text-brand-emerald">{course.coordinator}</p>
              {course.email && (
                <a
                  href={`mailto:${course.email}`}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-emerald/15 max-w-full break-all px-4 py-2 text-sm font-bold text-brand-emerald ring-1 ring-brand-emerald/30 transition hover:-translate-y-0.5 hover:bg-brand-emerald hover:text-white active:scale-95"
                >
                  <Mail className="h-4 w-4" aria-hidden /> {course.email}
                </a>
              )}
            </article>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {COURSE_COORDINATORS.map((c, i) => (
                <button
                  key={c.course}
                  type="button"
                  style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
                  onClick={() => {
                    sfx.pop()
                    setCourse(c)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className={`gd-fade-up w-full min-w-0 rounded-3xl bg-card p-4 text-left ring-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-emerald/15 active:scale-95 ${
                    course.course === c.course ? 'ring-2 ring-brand-emerald' : 'ring-line hover:ring-brand-emerald'
                  }`}
                >
                  <span className="font-extrabold text-brand-emerald">{c.course}</span>
                  <span className="block font-bold leading-snug">{c.title}</span>
                  <span className="mt-0.5 block text-xs text-muted">CC: {c.coordinator}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
