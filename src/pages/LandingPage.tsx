import {
  ArrowRight,
  Eye,
  EyeOff,
  HeartHandshake,
  MessagesSquare,
  ShieldCheck,
  Shuffle,
  Sparkles,
  UserRoundCheck,
} from 'lucide-react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import MascotArt from '../components/common/MascotArt'
import PlatformStatus from '../components/common/PlatformStatus'
import StartChatButton from '../components/matching/StartChatButton'

const STEPS = [
  {
    icon: Shuffle,
    title: '1. Tap Start Chat',
    text: 'No registration, no student ID, no university email. You get a mascot and a nickname, like Silent Panda.',
  },
  {
    icon: MessagesSquare,
    title: '2. Meet a stranger',
    text: 'Our server pairs you with one other person from the GUB-focused community. Just talk — guess departments, share a laugh.',
  },
  {
    icon: Eye,
    title: '3. Reveal, only if you want',
    text: 'Built some trust? Choose exactly which fields to share — name, department, batch, socials. Each side decides separately.',
  },
  {
    icon: HeartHandshake,
    title: '4. Connect or move on',
    text: 'Send a friend request to keep the connection, or tap Next and meet someone new. Blocking and reporting are always one tap away.',
  },
] as const

const FEATURES = [
  {
    icon: EyeOff,
    title: 'Anonymous by default',
    text: 'Your real identity stays separate from your mascot identity. Nothing personal is shared unless you choose it, field by field.',
  },
  {
    icon: UserRoundCheck,
    title: 'Consent-based reveal',
    text: 'A reveal request can be accepted, declined or ignored. Accepting theirs never forces you to reveal yours — and you can revoke anytime.',
  },
  {
    icon: Sparkles,
    title: 'Genuine connections',
    text: 'Friendships need both sides to agree. Save friends with an optional account later — chatting itself never needs one.',
  },
  {
    icon: ShieldCheck,
    title: 'Safety built in',
    text: 'Report, block and disconnect in every chat. Spam limits, link checks and human moderation keep the community kind.',
  },
] as const

const FAQS = [
  {
    q: 'Do I need to register or verify my student ID?',
    a: 'No. Open the site and start chatting anonymously. GreenDate is made for the Green University community, but accounts are not verified students and we never claim they are.',
  },
  {
    q: 'Who will I be matched with?',
    a: 'One other person who is waiting at the same time. The server pairs exactly two people, never you with yourself, and never someone you blocked.',
  },
  {
    q: 'When does the other person learn who I am?',
    a: 'Only if you send a reveal and choose the fields yourself. They can decline, and you can revoke visibility later. The default is always private.',
  },
  {
    q: 'What if someone is rude or unsafe?',
    a: 'Disconnect instantly, block them so you are never matched again, and report them for moderator review. Never share passwords, OTPs or money with a stranger.',
  },
  {
    q: 'Are my chats saved forever?',
    a: 'No. GreenDate is built for temporary conversations. Ordinary messages are cleaned up after disconnect under our retention policy; only report evidence may be kept for moderation, as explained in the Privacy Policy.',
  },
] as const

export default function LandingPage() {
  return (
    <div id="top" className="min-h-svh bg-surface text-ink">
      <Header />
      <main>
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-2 lg:pt-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-emerald ring-1 ring-line">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> For the GUB community
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
              Meet Someone New.
              <span className="block text-brand-emerald">Stay Anonymous.</span>
            </h1>
            <p className="mt-4 max-w-lg text-base text-muted sm:text-lg">
              Your campus is full of interesting people. Start a random conversation,
              share a laugh and discover genuine connections.
            </p>
            <div id="start" className="mt-7 flex flex-wrap items-center gap-3">
              <StartChatButton />
              <a
                href="#how"
                className="inline-flex items-center gap-2 rounded-full bg-card px-6 py-3.5 font-semibold ring-1 ring-line transition hover:ring-brand-emerald"
              >
                How It Works <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
            <p className="mt-3 text-sm text-muted">
              One tap creates your anonymous mascot identity — no account needed, ever, to start.
            </p>
            <div className="mt-6">
              <PlatformStatus />
            </div>
          </div>
          <div className="overflow-hidden rounded-[2rem] shadow-2xl ring-1 ring-line">
            <MascotArt />
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight">How GreenDate works</h2>
          <p className="mt-2 max-w-2xl text-muted">
            Open website → start chat → find a stranger → chat anonymously → reveal
            identity → connect → next. That is the whole journey.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <article key={step.title} className="rounded-3xl bg-card p-5 ring-1 ring-line">
                <step.icon className="h-7 w-7 text-brand-emerald" aria-hidden />
                <h3 className="mt-3 font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Features */}
        <section id="about" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight">Anonymous first. Friends when you are ready.</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {FEATURES.map((feature) => (
              <article key={feature.title} className="flex gap-4 rounded-3xl bg-card p-5 ring-1 ring-line">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-deep">
                  <feature.icon className="h-5 w-5 text-brand-mint" aria-hidden />
                </span>
                <div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{feature.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Safety */}
        <section id="safety" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6">
          <div className="rounded-[2rem] bg-brand-deep p-6 text-white sm:p-10">
            <ShieldCheck className="h-9 w-9 text-brand-mint" aria-hidden />
            <h2 className="mt-4 text-3xl font-bold tracking-tight">Safety and privacy, by design</h2>
            <ul className="mt-4 grid gap-3 text-sm leading-relaxed text-emerald-50/90 sm:grid-cols-2">
              <li>• Report, block and disconnect inside every chat.</li>
              <li>• Identity fields are shared only with your explicit, per-field consent.</li>
              <li>• Rate limits, spam and suspicious-link checks run on the server.</li>
              <li>• Temporary chats are cleaned up; report evidence is kept only for moderation.</li>
            </ul>
            <a href="/safety" className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-deep transition hover:bg-brand-mint">
              Read the safety guidelines <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto w-full max-w-3xl scroll-mt-24 px-4 py-12 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight">Frequently asked questions</h2>
          <div className="mt-6 space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group rounded-2xl bg-card px-5 py-4 ring-1 ring-line">
                <summary className="cursor-pointer list-none font-semibold marker:hidden">{faq.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-muted">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
