import { useEffect, useMemo, useState } from 'react'
import {
  Bus, ChevronDown, Clock, ExternalLink, GraduationCap, MapPin, Maximize2,
  Radio, RotateCcw, Search, Smartphone, Star, TriangleAlert,
} from 'lucide-react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { sfx } from '../lib/sfx'
import {
  APP_LINK, LIVE_TRACK_URL, ROUTES, SCHEDULE_LABEL,
  type TransportRoute, type Zone,
} from '../data/transport'

const ZONES: Array<{ id: Zone | 'all'; label: string }> = [
  { id: 'all', label: 'সব Route' },
  { id: 'south', label: 'South' },
  { id: 'north', label: 'North' },
  { id: 'shuttle', label: 'Shuttle 🚐' },
]

function toMinutes(t: string): number | null {
  const m = t.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (!m) return null
  let h = Number(m[1]) % 12
  if (m[3].toUpperCase() === 'PM') h += 12
  return h * 60 + Number(m[2])
}

function dhakaNow(): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }))
}

function nextBus(route: TransportRoute, now: Date): { time: string; mins: number; tomorrow: boolean } | null {
  const cur = now.getHours() * 60 + now.getMinutes()
  const times = route.to.map(toMinutes).filter((x): x is number => x !== null).sort((a, b) => a - b)
  if (!times.length) return null
  const fmt = (mins: number) => {
    const h24 = Math.floor(mins / 60)
    const h = h24 % 12 === 0 ? 12 : h24 % 12
    return `${h}:${String(mins % 60).padStart(2, '0')} ${h24 >= 12 ? 'PM' : 'AM'}`
  }
  const upcoming = times.find((t) => t > cur)
  if (upcoming !== undefined) return { time: fmt(upcoming), mins: upcoming - cur, tomorrow: false }
  return { time: fmt(times[0]), mins: times[0] + 1440 - cur, tomorrow: true }
}

function minsLabel(mins: number): string {
  if (mins < 60) return `আর ${mins} minute`
  return `আর ${Math.floor(mins / 60)} ঘণ্টা ${mins % 60 ? `${mins % 60} minute` : ''}`.trim()
}

export default function TransportPage() {
  const [query, setQuery] = useState('')
  const [zone, setZone] = useState<Zone | 'all'>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const [examSlot, setExamSlot] = useState<'morning' | 'afternoon' | null>(null)
  const [liveOpen, setLiveOpen] = useState(false)
  const [now, setNow] = useState(dhakaNow)
  const [myRoute, setMyRoute] = useState<string | null>(() => {
    try { return localStorage.getItem('greendate-my-route') } catch { return null }
  })

  useEffect(() => {
    const t = setInterval(() => setNow(dhakaNow()), 30_000)
    return () => clearInterval(t)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ROUTES.filter((r) => {
      if (zone !== 'all' && r.zone !== zone) return false
      if (!q) return true
      const hay = `${r.id} ${r.name} ${r.via} ${r.pickups.map((p) => p.place).join(' ')}`.toLowerCase()
      return hay.includes(q)
    })
  }, [query, zone])

  const my = ROUTES.find((r) => r.id === myRoute) ?? null
  const myNext = my ? nextBus(my, now) : null

  const saveMyRoute = (id: string) => {
    const next = myRoute === id ? null : id
    setMyRoute(next)
    try {
      if (next) localStorage.setItem('greendate-my-route', next)
      else localStorage.removeItem('greendate-my-route')
    } catch { /* ignore */ }
    sfx.success()
  }

  const openLive = () => {
    sfx.pop()
    setLiveOpen(true)
    requestAnimationFrame(() => {
      document.getElementById('live-track')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const examAdvice = (r: TransportRoute): string => {
    if (examSlot === 'morning') {
      const first = r.to[0]
      return first ? `সকালের exam: ${first} bus ধরো, pickup-এ 10 minute আগে পৌঁছাও।` : ''
    }
    const second = r.to[1]
    return second
      ? `দুপুরের exam: ${second} bus ধরো, pickup-এ 10 minute আগে পৌঁছাও।`
      : `দুপুরের exam-এর আলাদা bus নেই — সকালের ${r.to[0] ?? ''} bus-ই ধরতে হবে।`
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-28 pt-6 sm:px-6 md:pb-10">
        <div className="text-center">
          <span className="gd-icon-pop mx-auto flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-gradient-to-br from-emerald-600 to-green-400 text-white shadow-lg shadow-brand-emerald/30">
            <Bus className="h-9 w-9" aria-hidden />
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            GUB <span className="text-brand-emerald">Transport</span> 🚌
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Route, pickup time, next bus আর 📍 Live Track — সব এক জায়গায়।
          </p>
          <span className="mt-3 inline-block rounded-full bg-brand-deep px-3.5 py-1.5 text-xs font-extrabold text-brand-mint ring-1 ring-brand-emerald/40">
            {SCHEDULE_LABEL}
          </span>
        </div>

        {my && myNext && (
          <section className="gd-border-flow gd-important mt-6 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-brand-forest to-brand-emerald p-5 text-white shadow-xl shadow-brand-emerald/25">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-100/90">⭐ My Route · Next Bus</p>
            <div className="mt-1.5 flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-xl font-extrabold leading-tight">Route {my.id} · {my.name} → GUB</h2>
              <p className="text-2xl font-extrabold leading-none">{myNext.time}</p>
            </div>
            <p className="mt-1 text-sm text-emerald-50/95">
              {myNext.tomorrow ? 'আজকের bus শেষ — কাল সকালের প্রথম bus। ' : ''}{minsLabel(myNext.mins)} বাকি · {my.via}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => { sfx.pop(); setOpenId(my.id); document.getElementById(`route-${my.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }}
                className="rounded-full bg-white px-4 py-2 text-sm font-extrabold text-brand-deep transition active:scale-95">
                Route দেখো
              </button>
              <button type="button" onClick={openLive}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-deep/60 px-4 py-2 text-sm font-extrabold text-white ring-1 ring-white/40 transition active:scale-95">
                <Radio className="h-4 w-4" aria-hidden /> 📍 Live Track
              </button>
            </div>
          </section>
        )}

        <div className="gd-glow mt-6 flex items-center gap-2.5 rounded-2xl bg-card px-4 py-3 ring-1 ring-line">
          <Search className="h-5 w-5 shrink-0 text-brand-emerald" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="তোমার এলাকা লেখো… Jatrabari, Mirpur, Chashara"
            aria-label="Search route or pickup area"
            className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-muted"
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="shrink-0 text-muted active:scale-90">✕</button>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2" role="tablist" aria-label="Zone filter">
          {ZONES.map((z) => (
            <button key={z.id} type="button" role="tab" aria-selected={zone === z.id}
              onClick={() => { sfx.click(); setZone(z.id) }}
              className={`rounded-full px-4 py-2 text-sm font-extrabold ring-1 transition active:scale-95 ${
                zone === z.id ? 'bg-brand-emerald text-white ring-brand-emerald shadow-lg shadow-brand-emerald/30' : 'bg-card text-muted ring-line hover:text-brand-emerald'
              }`}>
              {z.label}
            </button>
          ))}
        </div>

        <section className="mt-5 rounded-[1.75rem] bg-card p-5 ring-1 ring-line">
          <h2 className="flex items-center gap-2 font-extrabold">
            <GraduationCap className="h-5 w-5 text-brand-emerald" aria-hidden /> Exam Helper 🎓
          </h2>
          <p className="mt-1 text-sm text-muted">তোমার exam কোন slot-এ? প্রতিটা route-এ কোন bus ধরবে বলে দেব।</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {([['morning', '🌅 সকালের Exam'], ['afternoon', '☀️ দুপুরের Exam']] as const).map(([slot, label]) => (
              <button key={slot} type="button" aria-pressed={examSlot === slot}
                onClick={() => { sfx.pop(); setExamSlot(examSlot === slot ? null : slot) }}
                className={`rounded-2xl px-3 py-3 text-sm font-extrabold ring-1 transition active:scale-95 ${
                  examSlot === slot ? 'bg-brand-emerald text-white ring-brand-emerald shadow-lg shadow-brand-emerald/30' : 'bg-surface text-muted ring-line'
                }`}>
                {label}
              </button>
            ))}
          </div>
          {examSlot && (
            <p className="gd-fade-up mt-3 rounded-2xl bg-brand-emerald/10 px-4 py-3 text-sm font-semibold text-brand-emerald ring-1 ring-brand-emerald/25">
              {examSlot === 'morning'
                ? 'সকালের exam হলে route-এর প্রথম bus ধরো। নিচে প্রতিটা card-এ তোমার bus দেখানো হচ্ছে 👇'
                : 'দুপুরের exam হলে বেশিরভাগ route-এ 10:30 AM bus আছে। যেখানে নেই, card-এ লিখে দিয়েছি 👇'}
            </p>
          )}
        </section>


        <section id="live-track" className="gd-border-flow mt-5 scroll-mt-24 overflow-hidden rounded-[1.75rem] bg-card ring-1 ring-line">
          <div className="p-5 pb-4">
            <h2 className="flex flex-wrap items-center gap-2 font-extrabold">
              <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" /></span>
              📍 Live Bus Track
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-400">LIVE</span>
            </h2>
            <ol className="mt-2.5 space-y-1 text-sm font-semibold leading-relaxed text-muted">
              <li>1️⃣ University ID/password দিয়ে <b className="text-ink">login</b> করো</li>
              <li>2️⃣ <b className="text-ink">Monitor</b>-এ যাও</li>
              <li>3️⃣ নিজের <b className="text-ink">bus select</b> করো — live map-এ দেখতে পাবে</li>
            </ol>
            <p className="mt-2.5 flex items-start gap-1.5 rounded-2xl bg-amber-400/15 px-3.5 py-2.5 text-[13px] font-bold leading-relaxed ring-1 ring-amber-400/30">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden />
              শুধু Monitor দেখো — Command, Configure বা Profile-এ যেও না। Map slow খুললে একটু wait করো, অথবা fullscreen-এ খোলো।
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              <button type="button" aria-expanded={liveOpen}
                onClick={() => { sfx.pop(); setLiveOpen(!liveOpen) }}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-emerald px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-brand-emerald/30 transition active:scale-95">
                <Radio className="h-4 w-4" aria-hidden /> {liveOpen ? 'Live Map বন্ধ করো' : '📍 Live Map খোলো'}
              </button>
              <a href={LIVE_TRACK_URL} target="_blank" rel="noreferrer" onClick={() => sfx.pop()}
                className="inline-flex items-center gap-1.5 rounded-full bg-surface px-4 py-2.5 text-sm font-extrabold text-brand-emerald ring-1 ring-brand-emerald/40 transition active:scale-95">
                <Maximize2 className="h-4 w-4" aria-hidden /> Fullscreen
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            </div>
          </div>
          {liveOpen && (
            <div className="gd-fade-up border-t border-line">
              <iframe
                src={LIVE_TRACK_URL}
                title="GUB Live Bus Track"
                loading="lazy"
                allow="fullscreen; geolocation"
                className="block h-[70svh] min-h-[480px] w-full bg-white"
              />
              <p className="px-5 py-3 text-center text-xs font-semibold text-muted">
                Login page/map আসতে সময় লাগতে পারে। না খুললে উপরের Fullscreen button ব্যবহার করো।
              </p>
            </div>
          )}
        </section>

        <p className="mt-5 text-sm font-bold text-muted">{filtered.length}টি route পাওয়া গেছে</p>

        <div className="mt-3 grid gap-3.5 sm:grid-cols-2">
          {filtered.map((r, i) => {
            const next = nextBus(r, now)
            const open = openId === r.id
            return (
              <article key={r.id} id={`route-${r.id}`}
                style={{ animationDelay: `${Math.min(i, 8) * 70}ms` }}
                className={`${i % 2 === 0 ? 'gd-fly-left' : 'gd-fly-right'} min-w-0 overflow-hidden rounded-[1.75rem] bg-card ring-1 ring-line transition-shadow hover:shadow-xl hover:shadow-brand-emerald/15`}>
                <div className="p-4.5 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-extrabold leading-tight">🚌 Route {r.id} · {r.name}</h3>
                      <p className="mt-0.5 text-xs font-semibold text-muted">{r.via}</p>
                    </div>
                    <button type="button" onClick={() => saveMyRoute(r.id)}
                      aria-label={myRoute === r.id ? 'Remove My Route' : 'Save as My Route'}
                      aria-pressed={myRoute === r.id}
                      className={`shrink-0 rounded-full p-2 ring-1 transition active:scale-90 ${myRoute === r.id ? 'bg-amber-400 text-white ring-amber-400' : 'text-muted ring-line hover:text-amber-500'}`}>
                      <Star className="h-4.5 h-5 w-5" fill={myRoute === r.id ? 'currentColor' : 'none'} aria-hidden />
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-2xl bg-surface px-2 py-2.5 ring-1 ring-line">
                      <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">→ GUB যাওয়া</p>
                      <p className="mt-0.5 break-words text-[13px] font-extrabold leading-snug">{r.to.join(' · ') || '—'}</p>
                    </div>
                    <div className="rounded-2xl bg-surface px-2 py-2.5 ring-1 ring-line">
                      <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">GUB থেকে ফেরা ↩</p>
                      <p className="mt-0.5 break-words text-[13px] font-extrabold leading-snug">{r.fromGub.join(' · ') || '—'}</p>
                    </div>
                  </div>

                  {next && (
                    <p className="mt-2.5 flex items-center gap-1.5 text-sm font-bold text-brand-emerald">
                      <Clock className="h-4 w-4 shrink-0" aria-hidden />
                      Next bus {next.time}{next.tomorrow ? ' (কাল)' : ''} · {minsLabel(next.mins)}
                    </p>
                  )}
                  {examSlot && (
                    <p className="gd-fade-up mt-2 rounded-xl bg-amber-400/15 px-3 py-2 text-[13px] font-bold leading-snug ring-1 ring-amber-400/30">
                      🎓 {examAdvice(r)}
                    </p>
                  )}
                  {r.buses.length > 0 && (
                    <p className="mt-2 break-words text-xs font-semibold leading-relaxed text-muted">
                      Bus: {r.buses.map((b) => b.plate).join(', ')}
                    </p>
                  )}

                  <div className="mt-3.5 flex flex-wrap gap-2">
                    <button type="button" aria-expanded={open}
                      onClick={() => { sfx.pop(); setOpenId(open ? null : r.id) }}
                      className="inline-flex items-center gap-1 rounded-full bg-brand-emerald px-4 py-2 text-sm font-extrabold text-white shadow-md shadow-brand-emerald/30 transition active:scale-95">
                      <MapPin className="h-4 w-4" aria-hidden /> Pickup {r.pickups.length}টি
                      <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden />
                    </button>
                    <button type="button" onClick={openLive}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 py-2 text-sm font-extrabold text-emerald-700 ring-1 ring-emerald-500/40 transition active:scale-95 dark:text-emerald-400">
                      <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span>
                      Live Track
                    </button>
                  </div>
                  {open && (
                    <div className="gd-fade-up mt-4 border-t border-line pt-4">
                      <ol className="relative ml-2 space-y-0 border-l-2 border-dashed border-brand-emerald/40">
                        {r.pickups.map((p, pi) => (
                          <li key={`${p.place}-${pi}`} style={{ animationDelay: `${pi * 60}ms` }}
                            className="gd-fade-up relative flex items-baseline justify-between gap-3 py-1.5 pl-5">
                            <span className={`absolute -left-[7px] top-2.5 h-3 w-3 rounded-full ring-2 ring-card ${pi === 0 ? 'bg-brand-emerald' : 'bg-brand-mint'}`} />
                            <span className="min-w-0 break-words text-sm font-semibold leading-snug">{p.place}</span>
                            {p.time && <span className="shrink-0 text-sm font-extrabold text-brand-emerald">{p.time}</span>}
                          </li>
                        ))}
                        <li className="relative flex items-baseline justify-between gap-3 py-1.5 pl-5">
                          <span className="absolute -left-[7px] top-2.5 h-3 w-3 rounded-full bg-amber-400 ring-2 ring-card" />
                          <span className="text-sm font-extrabold">🎓 Green University (GUB)</span>
                        </li>
                      </ol>
                      {r.note && <p className="mt-3 break-words text-[13px] font-semibold leading-relaxed text-muted">ℹ️ {r.note}</p>}

                      {r.buses.some((b) => b.liveUrl) && (
                        <div className="mt-4 rounded-2xl bg-emerald-500/10 px-4 py-3.5 ring-1 ring-emerald-500/30">
                          <p className="text-sm font-extrabold">📍 Bus Live দেখো <span className="font-bold text-emerald-700 dark:text-emerald-400">(login লাগবে না)</span></p>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {r.buses.filter((b) => b.liveUrl).map((b) => (
                              <a key={b.plate} href={b.liveUrl} target="_blank" rel="noreferrer" onClick={() => sfx.pop()}
                                className="inline-flex max-w-full items-center gap-1.5 break-all rounded-full bg-brand-emerald px-3.5 py-2 text-[13px] font-extrabold text-white shadow-md shadow-brand-emerald/30 transition active:scale-95">
                                📍 Live · {b.plate}
                                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
                              </a>
                            ))}
                          </div>
                          <p className="mt-2.5 text-xs font-semibold leading-relaxed text-muted">
                            Live page খুলতে একটু সময় লাগতে পারে। Map blank দেখালে Layers থেকে OpenStreetMap select করো।
                          </p>
                        </div>
                      )}
                      <button type="button" onClick={openLive}
                        className="mt-3 flex w-full items-center gap-2 rounded-2xl bg-surface px-4 py-3.5 text-left ring-1 ring-line transition active:scale-[0.99]">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-400">
                          <Radio className="h-5 w-5" aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-extrabold">📍 সব Bus Live Track</span>
                          <span className="block text-xs font-semibold text-muted">Login করে Monitor-এ সব bus একসাথে দেখো</span>
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <div className="gd-pop-in mt-6 rounded-[1.75rem] bg-card p-8 text-center ring-1 ring-line">
            <p className="text-4xl">🚌</p>
            <p className="mt-2 font-extrabold">এই এলাকার route পাওয়া যায়নি</p>
            <p className="mt-1 text-sm text-muted">অন্য নাম লিখে দেখো, যেমন Kuril, Bhulta, Gawsia।</p>
            <button type="button" onClick={() => { sfx.click(); setQuery(''); setZone('all') }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-emerald px-4 py-2 text-sm font-extrabold text-white active:scale-95">
              <RotateCcw className="h-4 w-4" aria-hidden /> সব route দেখো
            </button>
          </div>
        )}

        <section className="mt-6 rounded-[1.75rem] bg-card p-5 ring-1 ring-line">
          <h2 className="flex items-center gap-2 font-extrabold">
            <Smartphone className="h-5 w-5 text-brand-emerald" aria-hidden /> Live Bus App
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            উপরে <b>Live Bus Track</b>-এ login করে live map দেখো। Phone-এ আরও সহজে দেখতে university-র app-ও ব্যবহার করতে পারো।
          </p>
          <div className="mt-3.5 flex flex-wrap gap-2.5">
            <a href={APP_LINK} target="_blank" rel="noreferrer" onClick={() => sfx.pop()}
              className="rounded-full bg-brand-emerald px-5 py-2.5 text-sm font-extrabold text-white shadow-md shadow-brand-emerald/30 transition active:scale-95">
              📱 ObhaiVTS App Download
            </a>
          </div>
          <p className="mt-3.5 flex items-start gap-1.5 text-[13px] font-semibold leading-relaxed text-muted">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden />
            Pickup-এর অন্তত 10 minute আগে পৌঁছাও। বেশিরভাগ route-এ সামনের 8টি seat faculty/admin-এর জন্য reserved
            (Route 05_1 ও 05_2-তে 4টি)। 6:00 PM GUB–Shewrapara service এই সময়ে চলবে না।
            Schedule বদলালে এই page update হয়ে যাবে।
          </p>
        </section>
      </main>
      <Footer />
    </div>
  )
}
