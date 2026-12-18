import { useEffect, useMemo, useState } from 'react'
import { Flag, GraduationCap, Search, Star, X } from 'lucide-react'
import Header from '../components/layout/Header'
import { sfx } from '../lib/sfx'
import Footer from '../components/layout/Footer'
import { DEPARTMENTS, FACULTY, type Faculty } from '../data/faculty'
import {
  fetchFacultyReviews,
  fetchFacultyStats,
  reportFacultyReview,
  submitFacultyReview,
  type FacultyReview,
  type FacultyStats,
} from '../services/facultyReviews'

function Stars({ value, onChange, label }: { value: number; onChange?: (v: number) => void; label: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role={onChange ? 'radiogroup' : undefined} aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          aria-label={`${label} ${n} star`}
          className={onChange ? 'p-0.5 transition hover:scale-110' : 'cursor-default p-0'}
        >
          <Star
            className={`h-5 w-5 ${n <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-muted'}`}
            aria-hidden
          />
        </button>
      ))}
    </span>
  )
}


function FacultyAvatar({ faculty, size = 'md' }: { faculty: Faculty; size?: 'md' | 'lg' }) {
  const [failed, setFailed] = useState(false)
  const cls = size === 'lg' ? 'h-16 w-16 text-lg' : 'h-12 w-12 text-sm'
  const initials = faculty.name.split(' ').map((w) => w.replace(/[^A-Za-z]/g, '')).filter((w) => w && !/^(mr|ms|mrs|dr|prof|professor|md|most|mst)$/i.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
  if (faculty.photo && !failed) {
    return <img src={faculty.photo} alt="" loading="lazy" onError={() => setFailed(true)} className={`${cls} shrink-0 rounded-full object-cover ring-2 ring-brand-emerald/40`} />
  }
  return (
    <span aria-hidden className={`${cls} flex shrink-0 items-center justify-center rounded-full bg-brand-emerald/15 font-bold text-brand-emerald ring-2 ring-brand-emerald/40`}>
      {initials}
    </span>
  )
}

const QUESTIONS = [
  { id: 'teaching', bn: 'স্যার/ম্যাম ক্লাসে কেমন পড়ান?', en: 'Teaching quality' },
  { id: 'friendliness', bn: 'ব্যবহার কেমন? প্রশ্ন করলে রাগ করেন?', en: 'Friendliness' },
  { id: 'marking', bn: 'খাতা দেখা ও নম্বর দেওয়া কেমন?', en: 'Marking fairness' },
] as const

export default function FacultyReviewsPage() {
  const [query, setQuery] = useState('')
  const [dept, setDept] = useState<string>('All')
  const [stats, setStats] = useState<Map<string, FacultyStats>>(new Map())
  const [selected, setSelected] = useState<Faculty | null>(null)
  const [reviews, setReviews] = useState<FacultyReview[]>([])
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [ratings, setRatings] = useState({ teaching: 5, friendliness: 5, marking: 5 })
  const [workload, setWorkload] = useState('medium')
  const [wouldRetake, setWouldRetake] = useState(true)
  const [courseCode, setCourseCode] = useState('')
  const [body, setBody] = useState('')

  async function ensureSession() {
    const { ensureAnonymousSession } = await import('../services/auth')
    const matching = await import('../services/matching')
    const session = await ensureAnonymousSession()
    await matching.registerSession(session.identity)
  }

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        await ensureSession()
        const map = await fetchFacultyStats()
        if (!cancelled) setStats(map)
      } catch {
        /* stats are optional decoration; list still works */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(
    () =>
      FACULTY.filter(
        (f) =>
          (dept === 'All' || f.dept === dept) &&
          f.name.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [dept, query],
  )

  async function openFaculty(f: Faculty) {
    setSelected(f)
    setReviews([])
    setNotice(null)
    try {
      await ensureSession()
      setReviews(await fetchFacultyReviews(f.key))
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Reviews load failed.')
    }
  }

  async function submit() {
    if (!selected) return
    setBusy(true)
    setNotice(null)
    try {
      await ensureSession()
      await submitFacultyReview({
        facultyKey: selected.key,
        ...ratings,
        workload,
        wouldRetake,
        courseCode,
        body,
      })
      setBody('')
      setCourseCode('')
      setReviews(await fetchFacultyReviews(selected.key))
      setStats(await fetchFacultyStats())
      sfx.success()
      setNotice('ধন্যবাদ! তোমার রিভিউ প্রকাশিত হয়েছে (anonymous).')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Review submit failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <div className="text-center">
          <GraduationCap className="mx-auto h-10 w-10 text-brand-emerald" aria-hidden />
          <h1 className="mt-3 text-3xl font-bold tracking-tight">Faculty Review</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">
            স্যার/ম্যাম কেমন পড়ান — ছাত্রদের anonymous রিভিউ। {FACULTY.length} GUB faculty
            from official department pages. Review teaching, not the person.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label className="flex flex-1 items-center gap-2 rounded-full bg-card px-4 py-2.5 gd-glow ring-1 ring-brand-emerald/50 focus-within:ring-2 focus-within:ring-brand-emerald">
            <Search className="h-4 w-4 text-muted" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="শিক্ষকের নাম খুঁজুন… Search faculty name"
              className="w-full bg-transparent outline-none"
            />
          </label>
          <select
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            aria-label="Department filter"
            className="rounded-full bg-card px-4 py-2.5 font-semibold ring-1 ring-line outline-none"
          >
            <option>All</option>
            {DEPARTMENTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>

        <p className="mt-3 text-sm text-muted">{filtered.length} faculty</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((f, i) => {
            const s = stats.get(f.key)
            const avg = s ? (s.avg_teaching + s.avg_friendliness + s.avg_marking) / 3 : 0
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => { sfx.pop(); void openFaculty(f) }}
                style={{ animationDelay: `${Math.min(i, 12) * 45}ms` }}
                className="gd-fade-up group relative overflow-hidden rounded-3xl bg-card p-4 text-left ring-1 ring-line transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:ring-brand-emerald hover:shadow-2xl hover:shadow-brand-emerald/20 active:scale-95"
              >
                <span aria-hidden className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-brand-emerald/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                <span aria-hidden className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-emerald/10 blur-xl transition-all duration-500 group-hover:scale-150 group-hover:bg-brand-emerald/25" />
                <span className="relative flex items-center gap-3">
                  <span className="transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                    <FacultyAvatar faculty={f} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold leading-snug transition-colors group-hover:text-brand-emerald">{f.name}</span>
                    <span className="mt-0.5 block text-xs text-muted">{f.title}</span>
                  </span>
                </span>
                <span className="relative mt-2 flex items-center justify-between">
                  <span className="inline-block rounded-full bg-brand-emerald/15 px-2.5 py-0.5 text-[11px] font-bold text-brand-emerald ring-1 ring-brand-emerald/25 transition group-hover:bg-brand-emerald group-hover:text-white">
                    {f.dept}
                  </span>
                  <span className="text-xs font-bold text-brand-emerald opacity-0 transition-all duration-300 group-hover:opacity-100">
                    Review দেখো →
                  </span>
                </span>
                <span className="relative mt-2 flex items-center gap-2 text-sm">
                  <span className="transition-transform duration-300 group-hover:scale-110">
                    <Stars value={avg} label="Average rating" />
                  </span>
                  <span className="text-muted">
                    {s ? `${avg.toFixed(1)} · ${s.review_count} review${s.review_count === 1 ? '' : 's'} · ${s.retake_pct}% আবার নিতে চায়` : 'No reviews yet · প্রথম রিভিউ দাও'}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
        {filtered.length === 0 && (
          <p className="mt-8 text-center text-muted">কোনো শিক্ষক পাওয়া যায়নি। Try another name.</p>
        )}
      </main>
      <Footer />

      {selected && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-3" role="dialog" aria-modal="true">
          <div className="mx-auto my-4 w-full max-w-xl rounded-3xl bg-surface p-5 ring-1 ring-line">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <FacultyAvatar faculty={selected} size="lg" />
                <div>
                <h2 className="text-xl font-bold leading-snug">{selected.name}</h2>
                <p className="text-sm text-muted">
                  {selected.title} · {selected.dept}
                </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="rounded-full p-2 ring-1 ring-line transition hover:ring-red-400"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            {notice && <p className="mt-3 text-sm font-medium text-brand-emerald">{notice}</p>}

            <div className="mt-4 space-y-3">
              {reviews.length === 0 && (
                <p className="text-sm text-muted">এখনো কোনো রিভিউ নেই। প্রথম রিভিউ তুমিই দাও!</p>
              )}
              {reviews.map((r) => (
                <article key={r.id} className="rounded-2xl bg-card p-3.5 ring-1 ring-line">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold">{r.reviewer_nickname}</span>
                    {r.course_code && (
                      <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-bold ring-1 ring-line">
                        {r.course_code}
                      </span>
                    )}
                    <span className="text-xs text-muted">
                      {new Date(r.created_at).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      aria-label="Report review"
                      onClick={() =>
                        void reportFacultyReview(r.id).then(() => setNotice('Report sent to moderator.'))
                      }
                      className="ml-auto rounded-full p-1.5 text-muted transition hover:text-amber-400"
                    >
                      <Flag className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    <span>পড়ানো <Stars value={r.teaching} label="Teaching" /></span>
                    <span>ব্যবহার <Stars value={r.friendliness} label="Friendliness" /></span>
                    <span>নম্বর <Stars value={r.marking} label="Marking" /></span>
                    <span>{r.would_retake ? '✅ আবার কোর্স নিতে চায়' : '❌ আবার নিতে চায় না'}</span>
                  </div>
                  {r.body && <p className="mt-2 whitespace-pre-wrap break-words text-sm">{r.body}</p>}
                </article>
              ))}
            </div>

            <form
              className="mt-5 rounded-2xl bg-card p-4 ring-1 ring-line"
              onSubmit={(e) => {
                e.preventDefault()
                void submit()
              }}
            >
              <h3 className="font-bold">তোমার রিভিউ দাও (anonymous)</h3>
              {QUESTIONS.map((q) => (
                <div key={q.id} className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm">
                    {q.bn} <span className="text-muted">· {q.en}</span>
                  </span>
                  <Stars
                    value={ratings[q.id]}
                    label={q.en}
                    onChange={(v) => setRatings((r) => ({ ...r, [q.id]: v }))}
                  />
                </div>
              ))}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>অ্যাসাইনমেন্ট/কুইজ কেমন দেন? <span className="text-muted">· Workload</span></span>
                <span className="inline-flex gap-1.5">
                  {[
                    ['light', 'কম'],
                    ['medium', 'মাঝারি'],
                    ['heavy', 'বেশি'],
                  ].map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setWorkload(v)}
                      className={`rounded-full px-3 py-1 text-xs font-bold ring-1 transition ${
                        workload === v ? 'bg-brand-emerald text-white ring-brand-emerald' : 'ring-line'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>আবার এই স্যার/ম্যামের কোর্স নিতে চাইবে?</span>
                <span className="inline-flex gap-1.5">
                  {[
                    [true, 'হ্যাঁ ✅'],
                    [false, 'না ❌'],
                  ].map(([v, label]) => (
                    <button
                      key={String(v)}
                      type="button"
                      onClick={() => setWouldRetake(v as boolean)}
                      className={`rounded-full px-3 py-1 text-xs font-bold ring-1 transition ${
                        wouldRetake === v ? 'bg-brand-emerald text-white ring-brand-emerald' : 'ring-line'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </span>
              </div>
              <input
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                maxLength={20}
                placeholder="Course code (optional) — যেমন CSE 209"
                className="mt-3 w-full rounded-2xl bg-surface px-3.5 py-2.5 text-sm ring-1 ring-line outline-none focus:ring-brand-emerald"
              />
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="এক লাইনে তোমার অভিজ্ঞতা লেখো… (Bangla or English)"
                className="mt-2 w-full resize-none rounded-2xl bg-surface px-3.5 py-2.5 text-sm ring-1 ring-line outline-none focus:ring-brand-emerald"
              />
              <p className="mt-1 text-xs text-muted">
                শুধু পড়ানো নিয়ে লেখো, ব্যক্তিগত আক্রমণ নয়। One review per teacher — আবার দিলে আগেরটা update হবে।
              </p>
              <button
                type="submit"
                disabled={busy}
                className="mt-3 w-full rounded-full bg-brand-emerald py-3 font-bold text-white transition hover:bg-brand-forest disabled:opacity-60"
              >
                {busy ? 'Publishing…' : 'রিভিউ প্রকাশ করুন · Publish review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
