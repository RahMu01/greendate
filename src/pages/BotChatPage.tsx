import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bot, Search, Send } from 'lucide-react'
import Header from '../components/layout/Header'
import { sfx } from '../lib/sfx'
import Footer from '../components/layout/Footer'
import MascotAvatar from '../components/common/MascotAvatar'

type Msg = { id: number; from: 'me' | 'bot'; body: string; time: string }

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

const FALLBACKS = [
  'Hmm, interesting! Tell me more. By the way, which department are you from?',
  'Bolo bolo, shunchi! 😄 What is your favourite place on campus?',
  'That sounds fun. Do you like morning classes or afternoon classes?',
  'Haha, nice! If a real stranger comes online, tap FIND A STRANGER above.',
  'Ami GreenBot, campus er choto bondhu. Ask me for a joke or study tip!',
  'Good point! What are you studying these days?',
]

function botReply(input: string, turn: number): string {
  const t = input.toLowerCase()
  if (/\b(hi|hello|hey|salam|assalamu)\b/.test(t))
    return 'Hello hello! 👋 Ami GreenBot. Nobody is online right now, so I am keeping you company. Kemon acho?'
  if (/kemon|how are you|ki obostha/.test(t))
    return 'Ami bhalo achi, dhonnobad! Tumi kemon acho? Class chilo ajke?'
  if (/joke|funny|hasao/.test(t))
    return 'Why did the CSE student bring a ladder to class? Because the syllabus was over his head! 😄'
  if (/exam|study|pora|porashona|assignment/.test(t))
    return 'Study tip: 25 minute poro, 5 minute break. Phone dure rakho. You can do it! 📚'
  if (/dept|department|cse|eee|bba|english|law/.test(t))
    return 'Nice department! Green University te onek bhalo manush ache. Your batch koto?'
  if (/batch|section|semester/.test(t))
    return 'Batch life is the best life. Section er bondhura kemon? 😄'
  if (/name|nam ki|who are you|tumi ke/.test(t))
    return 'Ami GreenBot 🤖 — GreenDate er bot bondhu. I am not a real student, just here so you are never alone.'
  if (/real|stranger|manush|human|online/.test(t))
    return 'Real stranger ekhono ashe nai. Tap FIND A STRANGER and wait a little — or chat with me meanwhile!'
  if (/bye|allah hafez|goodbye|gelam/.test(t))
    return 'Allah Hafez! 👋 Abar esho. Real stranger pele moja hobe!'
  if (/love|prem|date|girlfriend|boyfriend/.test(t))
    return 'Haha! Ami bot, prem amar jonno na 😄 Kintu bhalo bondhu pete FIND A STRANGER try koro.'
  if (/sad|kharap|tension|stress|bore|boring/.test(t))
    return 'Mon kharap? Ek cup cha khao, ektu hatahati koro. Ami achi, bolo ki hoyeche. 💚'
  if (/thank|dhonnobad|thanks/.test(t)) return 'You are most welcome! 💚 Aro kichu bolba?'
  if (/food|khabar|cha|coffee|biryani/.test(t))
    return 'Cha-biscuit is campus life! ☕ Canteen er cha kheyecho ajke?'
  return FALLBACKS[turn % FALLBACKS.length]
}

export default function BotChatPage() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 0,
      from: 'bot',
      body: 'Hello! 👋 Ami GreenBot — a bot, not a real student. No stranger is online right now, so chat with me until someone arrives!',
      time: now(),
    },
  ])
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const turnRef = useRef(0)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  function send() {
    const body = draft.trim()
    if (!body || typing) return
    setDraft('')
    sfx.send()
    setMessages((m) => [...m, { id: Date.now(), from: 'me', body, time: now() }])
    setTyping(true)
    const reply = botReply(body, turnRef.current++)
    window.setTimeout(
      () => {
        setTyping(false)
        sfx.receive()
        setMessages((m) => [...m, { id: Date.now() + 1, from: 'bot', body: reply, time: now() }])
      },
      900 + Math.min(reply.length * 18, 1600),
    )
  }

  return (
    <div className="flex min-h-svh flex-col bg-surface text-ink">
      <Header />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pb-6">
        <div className="sticky top-0 z-10 -mx-4 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <MascotAvatar mascot="owl" />
            <div className="min-w-[140px] flex-1">
              <p className="flex items-center gap-2 font-bold">
                GreenBot
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-emerald/15 px-2 py-0.5 text-[11px] font-bold text-brand-emerald">
                  <Bot className="h-3 w-3" aria-hidden /> BOT
                </span>
              </p>
              <p className="text-xs text-muted">
                {typing ? 'typing…' : 'Not a real student · here while you wait'}
              </p>
            </div>
            <Link
              to="/matching"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-emerald px-3 py-2 text-sm font-bold text-white transition hover:bg-brand-forest"
            >
              <Search className="h-4 w-4" aria-hidden /> Find a stranger
            </Link>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 py-4">
          <p className="rounded-2xl bg-card px-4 py-3 text-center text-sm text-muted ring-1 ring-line">
            You are chatting with a bot because no stranger is active. GreenBot never
            asks for passwords, OTPs or money.
          </p>
          {messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[80%] rounded-3xl px-4 py-2.5 ${
                m.from === 'me'
                  ? 'self-end rounded-br-lg bg-brand-emerald text-white'
                  : 'self-start rounded-bl-lg bg-card ring-1 ring-line'
              }`}
            >
              <p className="whitespace-pre-wrap break-words">{m.body}</p>
              <p className={`mt-1 text-[11px] ${m.from === 'me' ? 'text-white/70' : 'text-muted'}`}>
                {m.time}
              </p>
            </div>
          ))}
          {typing && <p className="text-sm text-muted">GreenBot is typing…</p>}
          <div ref={endRef} />
        </div>

        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send()
              }
            }}
            rows={1}
            maxLength={1000}
            placeholder="Say hello to GreenBot…"
            className="max-h-32 flex-1 resize-none rounded-3xl bg-card px-4 py-3 ring-1 ring-line outline-none focus:ring-brand-emerald"
          />
          <button
            type="button"
            onClick={send}
            disabled={!draft.trim() || typing}
            aria-label="Send message"
            className="rounded-full bg-brand-emerald p-3.5 text-white transition hover:bg-brand-forest disabled:opacity-50"
          >
            <Send className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </main>
      <Footer />
    </div>
  )
}
