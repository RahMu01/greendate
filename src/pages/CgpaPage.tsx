import { useEffect, useMemo, useState } from 'react'
import { Calculator, Plus, RotateCcw, Target, Trash2 } from 'lucide-react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { sfx } from '../lib/sfx'

const GRADES = [
  { letter: 'A+', point: 4.0, marks: '80+' },
  { letter: 'A', point: 3.75, marks: '75–79' },
  { letter: 'A-', point: 3.5, marks: '70–74' },
  { letter: 'B+', point: 3.25, marks: '65–69' },
  { letter: 'B', point: 3.0, marks: '60–64' },
  { letter: 'B-', point: 2.75, marks: '55–59' },
  { letter: 'C+', point: 2.5, marks: '50–54' },
  { letter: 'C', point: 2.25, marks: '45–49' },
  { letter: 'D', point: 2.0, marks: '40–44' },
  { letter: 'F', point: 0, marks: '<40' },
] as const

type Course = { id: number; name: string; credit: number; grade: string }

const DEFAULTS: Course[] = [
  { id: 1, name: '', credit: 3, grade: 'A+' },
  { id: 2, name: '', credit: 3, grade: 'A' },
  { id: 3, name: '', credit: 3, grade: 'A-' },
  { id: 4, name: '', credit: 1.5, grade: 'A+' },
]

function pointOf(letter: string) {
  return GRADES.find((g) => g.letter === letter)?.point ?? 0
}

export default function CgpaPage() {
  const [courses, setCourses] = useState<Course[]>(() => {
    try {
      const raw = localStorage.getItem('greendate-cgpa-courses')
      if (raw) return JSON.parse(raw) as Course[]
    } catch { /* ignore */ }
    return DEFAULTS
  })
  const [prevCgpa, setPrevCgpa] = useState('')
  const [prevCredits, setPrevCredits] = useState('')
  const [target, setTarget] = useState('3.50')

  useEffect(() => {
    try { localStorage.setItem('greendate-cgpa-courses', JSON.stringify(courses)) } catch { /* ignore */ }
  }, [courses])

  const { credits, points, gpa } = useMemo(() => {
    const credits = courses.reduce((a, c) => a + (Number(c.credit) || 0), 0)
    const points = courses.reduce((a, c) => a + (Number(c.credit) || 0) * pointOf(c.grade), 0)
    return { credits, points, gpa: credits > 0 ? points / credits : 0 }
  }, [courses])

  const prevC = Number(prevCgpa) || 0
  const prevCr = Number(prevCredits) || 0
  const cgpa = prevCr > 0 && credits > 0 ? (prevC * prevCr + points) / (prevCr + credits) : gpa

  const targetNum = Number(target) || 0
  const needed =
    prevCr > 0 && credits > 0
      ? (targetNum * (prevCr + credits) - prevC * prevCr) / credits
      : null

  const verdict =
    cgpa >= 3.75 ? 'অসাধারণ! 🔥' : cgpa >= 3.5 ? 'খুব ভালো! 💚' : cgpa >= 3 ? 'ভালো, আরও পারবে!' : cgpa >= 2.5 ? 'চেষ্টা চালিয়ে যাও 💪' : cgpa > 0 ? 'হাল ছেড়ো না, পরের সেমিস্টারে ঘুরে দাঁড়াও!' : ''

  const pct = Math.min(100, (cgpa / 4) * 100)
  const R = 52
  const circ = 2 * Math.PI * R

  function update(id: number, patch: Partial<Course>) {
    setCourses((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="text-center">
          <Calculator className="gd-icon-pop mx-auto h-12 w-12 text-brand-emerald" aria-hidden />
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            CGPA <span className="text-brand-emerald">Calculator</span>
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">
            GUB official UGC grading scale অনুযায়ী — course, credit আর grade দিলেই GPA/CGPA হিসাব ✨
          </p>
        </div>

        <div className="mt-8 grid min-w-0 gap-4 lg:grid-cols-[1.5fr_1fr]">
          {/* Courses */}
          <section className="gd-fly-left min-w-0 rounded-[1.75rem] bg-card p-4 ring-1 ring-line sm:p-5">
            <h2 className="font-extrabold">📚 এই সেমিস্টারের কোর্সগুলো</h2>
            <div className="mt-4 space-y-2.5">
              {courses.map((c, i) => (
                <div
                  key={c.id}
                  style={{ animationDelay: `${i * 70}ms` }}
                  className="gd-fade-up flex items-center gap-2"
                >
                  <input
                    value={c.name}
                    onChange={(e) => update(c.id, { name: e.target.value })}
                    placeholder={`Course ${i + 1} (CSE 209)`}
                    className="min-w-0 flex-1 rounded-full bg-surface px-4 py-2.5 text-sm font-semibold outline-none ring-1 ring-line focus:ring-2 focus:ring-brand-emerald"
                  />
                  <select
                    value={c.credit}
                    onChange={(e) => update(c.id, { credit: Number(e.target.value) })}
                    aria-label="Credit"
                    className="w-[4.6rem] shrink-0 rounded-full bg-surface px-2 py-2.5 text-sm font-bold outline-none ring-1 ring-line focus:ring-2 focus:ring-brand-emerald"
                  >
                    {[0.5, 1, 1.5, 2, 3, 4].map((v) => (
                      <option key={v} value={v}>{v} cr</option>
                    ))}
                  </select>
                  <select
                    value={c.grade}
                    onChange={(e) => { update(c.id, { grade: e.target.value }); sfx.click() }}
                    aria-label="Grade"
                    className="gd-glow w-[4.2rem] shrink-0 rounded-full bg-surface px-2 py-2.5 text-sm font-extrabold text-brand-emerald outline-none ring-1 ring-brand-emerald/50"
                  >
                    {GRADES.map((g) => (
                      <option key={g.letter} value={g.letter}>{g.letter}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    aria-label="Remove course"
                    onClick={() => { setCourses((cs) => cs.filter((x) => x.id !== c.id)); sfx.click() }}
                    className="shrink-0 rounded-full p-2 text-muted transition hover:bg-rose-500/10 hover:text-rose-500 active:scale-90"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setCourses((cs) => [...cs, { id: Date.now(), name: '', credit: 3, grade: 'A' }])
                  sfx.pop()
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-emerald px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-forest active:scale-95"
              >
                <Plus className="h-4 w-4" aria-hidden /> Course যোগ করো
              </button>
              <button
                type="button"
                onClick={() => { setCourses(DEFAULTS); sfx.click() }}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold ring-1 ring-line transition hover:ring-brand-emerald active:scale-95"
              >
                <RotateCcw className="h-4 w-4" aria-hidden /> Reset
              </button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-bold text-muted">আগের CGPA (থাকলে)</span>
                <input
                  value={prevCgpa}
                  onChange={(e) => setPrevCgpa(e.target.value)}
                  inputMode="decimal"
                  placeholder="3.40"
                  className="mt-1 w-full rounded-full bg-surface px-4 py-2.5 text-sm font-semibold outline-none ring-1 ring-line focus:ring-2 focus:ring-brand-emerald"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-muted">আগের মোট Credit</span>
                <input
                  value={prevCredits}
                  onChange={(e) => setPrevCredits(e.target.value)}
                  inputMode="decimal"
                  placeholder="45"
                  className="mt-1 w-full rounded-full bg-surface px-4 py-2.5 text-sm font-semibold outline-none ring-1 ring-line focus:ring-2 focus:ring-brand-emerald"
                />
              </label>
            </div>
          </section>

          {/* Result */}
          <section className="gd-fly-right gd-border-flow relative min-w-0 overflow-hidden rounded-[1.75rem] bg-card p-5 text-center ring-1 ring-line">
            <div className="relative mx-auto h-36 w-36">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle cx="60" cy="60" r={R} fill="none" strokeWidth="10" className="stroke-line" />
                <circle
                  cx="60" cy="60" r={R} fill="none" strokeWidth="10" strokeLinecap="round"
                  className="stroke-brand-emerald transition-all duration-700"
                  strokeDasharray={circ}
                  strokeDashoffset={circ - (pct / 100) * circ}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-extrabold tabular-nums">{cgpa.toFixed(2)}</span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  {prevCr > 0 ? 'CGPA' : 'Semester GPA'}
                </span>
              </div>
            </div>
            <p className="mt-2 font-bold text-brand-emerald">{verdict}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-surface p-3">
                <p className="text-lg font-extrabold tabular-nums">{gpa.toFixed(2)}</p>
                <p className="text-[11px] font-bold text-muted">Semester GPA</p>
              </div>
              <div className="rounded-2xl bg-surface p-3">
                <p className="text-lg font-extrabold tabular-nums">{credits}</p>
                <p className="text-[11px] font-bold text-muted">Credits</p>
              </div>
              <div className="rounded-2xl bg-surface p-3">
                <p className="text-lg font-extrabold tabular-nums">{courses.length}</p>
                <p className="text-[11px] font-bold text-muted">Courses</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-surface p-4 text-left">
              <p className="flex items-center gap-1.5 text-sm font-extrabold">
                <Target className="h-4 w-4 text-brand-emerald" aria-hidden /> Target CGPA
              </p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  inputMode="decimal"
                  className="w-24 rounded-full bg-card px-4 py-2 text-sm font-bold outline-none ring-1 ring-line focus:ring-2 focus:ring-brand-emerald"
                />
                <p className="text-xs leading-snug text-muted">
                  {needed === null
                    ? 'আগের CGPA + credit দিলে বলব এই সেমিস্টারে কত GPA লাগবে'
                    : needed <= 0
                      ? 'Target ইতিমধ্যে নিশ্চিত! 🎉'
                      : needed > 4
                        ? `এই সেমিস্টারে ${needed.toFixed(2)} লাগবে — 4.00-এর বেশি, তাই আরও সেমিস্টার লাগবে`
                        : `এই সেমিস্টারে GPA ${needed.toFixed(2)} পেলেই target পূরণ!`}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Grade table */}
        <section className="gd-fade-up mt-4 rounded-[1.75rem] bg-card p-5 ring-1 ring-line">
          <h2 className="font-extrabold">🎓 GUB Grading Scale (UGC Uniform)</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {GRADES.map((g) => (
              <div key={g.letter} className="rounded-2xl bg-surface p-3 text-center transition hover:-translate-y-0.5">
                <p className="text-xl font-extrabold text-brand-emerald">{g.letter}</p>
                <p className="text-xs font-bold tabular-nums">{g.point.toFixed(2)}</p>
                <p className="text-[11px] text-muted">{g.marks} marks</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            Source: Green University of Bangladesh official rules (UGC Uniform Grading System). হিসাব তোমার ফোনেই থাকে — কোথাও পাঠানো হয় না।
          </p>
        </section>
      </main>
      <Footer />
    </div>
  )
}
