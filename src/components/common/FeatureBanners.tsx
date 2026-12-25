import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Bot,
  Calculator,
  CalendarDays,
  FileText,
  GraduationCap,
  MessagesSquare,
} from 'lucide-react'
import MascotArt from './MascotArt'
import { sfx } from '../../lib/sfx'

const SLIDES = [
  {
    key: 'chat',
    href: '/matching',
    grad: 'from-emerald-700 via-emerald-600 to-teal-500',
    icon: MessagesSquare,
    badge: 'ANONYMOUS CHAT',
    title: 'নাম ছাড়াই আড্ডা শুরু!',
    sub: 'Random chat with a GUB stranger — no account, no student ID.',
    cta: 'Start Chat',
    mascot: true,
  },
  {
    key: 'cover',
    href: '/cover-page',
    grad: 'from-green-700 via-emerald-600 to-lime-500',
    icon: FileText,
    badge: 'NEW · COVERPAGE',
    title: 'কভার পেজ বানাও ১ মিনিটে!',
    sub: 'Lab · Assignment · Project — PDF download, campus printে সরাসরি পাঠাও।',
    cta: 'Make CoverPage',
    mascot: false,
  },
  {
    key: 'facultybook',
    href: '/faculty-directory',
    grad: 'from-teal-700 via-emerald-600 to-green-500',
    icon: BookOpen,
    badge: 'FACULTYBOOK',
    title: 'স্যারের রুম, ডেস্ক, ইমেইল',
    sub: 'সব ডিপার্টমেন্টের শিক্ষকদের অফিসিয়াল তথ্য এক জায়গায়।',
    cta: 'Open FacultyBook',
    mascot: false,
  },
  {
    key: 'reviews',
    href: '/faculty-reviews',
    grad: 'from-amber-600 via-orange-500 to-rose-500',
    icon: GraduationCap,
    badge: 'FACULTY REVIEW',
    title: 'স্যার/ম্যাম কেমন পড়ান?',
    sub: 'Anonymous stars for GUB teachers — পড়ানো, ব্যবহার, খাতা দেখা।',
    cta: 'See Reviews',
    mascot: false,
  },
  {
    key: 'calendar',
    href: '/academic-calendar',
    grad: 'from-sky-700 via-blue-600 to-indigo-500',
    icon: CalendarDays,
    badge: 'ACADEMIC CALENDAR 2027',
    title: 'পরীক্ষা কবে? ছুটি কবে?',
    sub: 'ক্লাস, মিড, ফাইনাল, পেমেন্ট ডেট — countdown সহ সব তারিখ।',
    cta: 'Open Calendar',
    mascot: false,
  },
  {
    key: 'cgpa',
    href: '/cgpa',
    grad: 'from-orange-600 via-amber-500 to-yellow-500',
    icon: Calculator,
    badge: 'CGPA CALCULATOR',
    title: 'GPA / CGPA হিসাব করো',
    sub: 'Course, credit, grade দাও — result সাথে সাথে।',
    cta: 'Calculate CGPA',
    mascot: false,
  },
  {
    key: 'bot',
    href: '/bot',
    grad: 'from-violet-700 via-purple-600 to-fuchsia-500',
    icon: Bot,
    badge: 'GREENBOT',
    title: 'কেউ অনলাইনে না থাকলে?',
    sub: 'অপেক্ষার সময় GreenBot-এর সাথে আড্ডা — সে বট, লুকানো না!',
    cta: 'Chat with GreenBot',
    mascot: false,
  },
] as const

export default function FeatureBanners() {
  const [index, setIndex] = useState(() => {
    const want = new URLSearchParams(window.location.search).get('banner')
    const found = SLIDES.findIndex((s) => s.key === want)
    return found >= 0 ? found : 0
  })
  const [paused, setPaused] = useState(false)
  const touchX = useRef<number | null>(null)

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 3500)
    return () => clearInterval(t)
  }, [paused])

  const go = (i: number) => setIndex(((i % SLIDES.length) + SLIDES.length) % SLIDES.length)

  return (
    <div
      className="relative overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-line"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        setPaused(true)
        touchX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        const start = touchX.current
        touchX.current = null
        setPaused(false)
        if (start === null) return
        const dx = e.changedTouches[0].clientX - start
        if (Math.abs(dx) > 45) go(index + (dx < 0 ? 1 : -1))
      }}
      aria-roledescription="carousel"
      aria-label="GreenDate main features"
    >
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {SLIDES.map((s) => (
          <a
            key={s.key}
            href={s.href}
            onClick={() => sfx.pop()}
            className={`relative block aspect-[4/3] w-full flex-none overflow-hidden bg-gradient-to-br ${s.grad} text-white sm:aspect-[16/10]`}
            aria-label={`${s.badge} — ${s.cta}`}
          >
            {s.mascot ? (
              <MascotArt />
            ) : (
              <>
                <span aria-hidden className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10" />
                <span aria-hidden className="absolute -bottom-16 -left-8 h-52 w-52 rounded-full bg-black/10" />
                <s.icon aria-hidden className="absolute -bottom-6 right-2 h-44 w-44 rotate-[-8deg] text-white/20 sm:h-56 sm:w-56" />
                <span className="relative flex h-full flex-col justify-center p-6 sm:p-9">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold tracking-widest">
                    <s.icon className="h-3.5 w-3.5" aria-hidden /> {s.badge}
                  </span>
                  <span className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">{s.title}</span>
                  <span className="mt-2 max-w-md text-sm leading-relaxed text-white/90 sm:text-base">{s.sub}</span>
                  <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-emerald-800 shadow-lg">
                    {s.cta} <ArrowRight className="h-4 w-4" aria-hidden />
                  </span>
                </span>
              </>
            )}
          </a>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5">
        {SLIDES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            aria-label={`Show ${s.badge}`}
            onClick={() => { sfx.click(); go(i) }}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === index ? 'w-7 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
