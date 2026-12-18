import { useEffect, useState } from 'react'
import { LoaderCircle, Lock, Mail, Save, ShieldCheck } from 'lucide-react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import MascotAvatar from '../components/common/MascotAvatar'
import type { AnonymousSession } from '../services/auth'
import { IDENTITY_FIELDS, type IdentityProfile } from '../services/reveal'

export default function ProfilePage() {
  const [session, setSession] = useState<AnonymousSession | null>(null)
  const [profile, setProfile] = useState<IdentityProfile>({})
  const [email, setEmail] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void (async () => {
      try {
        const { ensureAnonymousSession } = await import('../services/auth')
        const matching = await import('../services/matching')
        const reveal = await import('../services/reveal')
        const s = await ensureAnonymousSession()
        await matching.registerSession(s.identity)
        setSession(s)
        setProfile(await reveal.getMyIdentityProfile())
      } catch (err) {
        setNotice(err instanceof Error ? err.message : 'Could not load your profile.')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  async function save() {
    setBusy(true)
    setNotice(null)
    try {
      const reveal = await import('../services/reveal')
      setProfile(await reveal.saveIdentityProfile(profile))
      setNotice('Identity profile saved. It stays private until you choose fields to reveal in a chat.')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not save.')
    } finally {
      setBusy(false)
    }
  }

  async function linkEmail() {
    if (!email.trim()) return
    setBusy(true)
    setNotice(null)
    try {
      const friends = await import('../services/friends')
      await friends.linkEmailAccount(email.trim())
      setNotice('Confirmation email sent. Open it to finish linking — your anonymous identity and friends stay with you.')
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not link email.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-svh bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        <h1 className="text-2xl font-bold">Your profile</h1>
        {loading ? (
          <p className="mt-6 flex items-center gap-2 text-muted">
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden /> Loading…
          </p>
        ) : (
          <>
            {session && (
              <div className="mt-5 flex items-center gap-3 rounded-3xl bg-card p-4 ring-1 ring-line">
                <MascotAvatar mascot={session.identity.mascot} />
                <div>
                  <p className="font-bold">{session.identity.nickname}</p>
                  <p className="text-sm text-muted">Your anonymous identity. Strangers see only this.</p>
                </div>
              </div>
            )}

            <section className="mt-6 rounded-3xl bg-card p-5 ring-1 ring-line">
              <h2 className="flex items-center gap-2 font-bold">
                <Lock className="h-4 w-4 text-brand-emerald" aria-hidden /> Real identity (private)
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Optional. Nothing here is shown to anyone until, inside a chat, you pick exact
                fields and the stranger accepts your reveal. You can revoke anytime.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {IDENTITY_FIELDS.map((field) => (
                  <label key={field.id} className="block text-sm font-medium">
                    {field.label}
                    <input
                      value={profile[field.id] ?? ''}
                      maxLength={field.id.includes('social') || field.id === 'facebook' || field.id === 'instagram' || field.id === 'linkedin' ? 200 : 80}
                      onChange={(e) => setProfile((p) => ({ ...p, [field.id]: e.target.value }))}
                      className="mt-1 w-full rounded-2xl bg-surface px-3.5 py-2.5 ring-1 ring-line outline-none placeholder:text-muted focus:ring-brand-emerald"
                      placeholder={field.label}
                    />
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void save()}
                disabled={busy}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-emerald px-6 py-2.5 font-bold text-white transition hover:bg-brand-forest disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden /> Save privately
              </button>
            </section>

            <section className="mt-6 rounded-3xl bg-card p-5 ring-1 ring-line">
              <h2 className="flex items-center gap-2 font-bold">
                <Mail className="h-4 w-4 text-brand-emerald" aria-hidden /> Link an email (optional)
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Keep your identity and friends if you change phones. Chatting never requires an
                account — this is only for you.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-w-56 flex-1 rounded-full bg-surface px-4 py-2.5 ring-1 ring-line outline-none placeholder:text-muted focus:ring-brand-emerald"
                />
                <button
                  type="button"
                  onClick={() => void linkEmail()}
                  disabled={busy || !email.trim()}
                  className="rounded-full bg-surface px-5 py-2.5 font-semibold ring-1 ring-line transition hover:ring-brand-emerald disabled:opacity-60"
                >
                  Send confirmation
                </button>
              </div>
            </section>

            {notice && (
              <p className="mt-5 flex items-start gap-2 rounded-2xl bg-card px-4 py-3 text-sm ring-1 ring-line" role="status">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-emerald" aria-hidden />
                {notice}
              </p>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
