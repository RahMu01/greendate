import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, LoaderCircle, UserMinus, Users, X } from 'lucide-react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import MascotAvatar from '../components/common/MascotAvatar'
import type { Friend, FriendRequest } from '../services/friends'

export default function FriendsPage() {
  const [friends, setFriends] = useState<Friend[]>([])
  const [requests, setRequests] = useState<FriendRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const { ensureAnonymousSession } = await import('../services/auth')
      const matching = await import('../services/matching')
      const friendsSvc = await import('../services/friends')
      const session = await ensureAnonymousSession()
      await matching.registerSession(session.identity)
      setFriends(await friendsSvc.listFriends())
      setRequests(await friendsSvc.listFriendRequests())
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Could not load friends.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      if (!cancelled) await load()
    })()
    return () => {
      cancelled = true
    }
  }, [load])

  async function respond(id: string, accept: boolean) {
    const friendsSvc = await import('../services/friends')
    await friendsSvc.respondFriend(id, accept)
    await load()
  }

  async function remove(userId: string) {
    const friendsSvc = await import('../services/friends')
    await friendsSvc.unfriend(userId)
    await load()
  }

  const incoming = requests.filter((r) => r.incoming)
  const outgoing = requests.filter((r) => !r.incoming)

  return (
    <div className="min-h-svh bg-surface text-ink">
      <Header />
      <main className="mx-auto w-full max-w-2xl px-4 py-10">
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Users className="h-6 w-6 text-brand-emerald" aria-hidden /> Friends
        </h1>
        <p className="mt-2 text-sm text-muted">
          Friends are mutual — both people agreed. Add someone from inside a chat.
        </p>

        {loading ? (
          <p className="mt-6 flex items-center gap-2 text-muted">
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden /> Loading…
          </p>
        ) : (
          <>
            {incoming.length > 0 && (
              <section className="mt-6">
                <h2 className="font-bold">Friend requests</h2>
                <ul className="mt-3 space-y-2">
                  {incoming.map((r) => (
                    <li key={r.id} className="flex items-center gap-3 rounded-3xl bg-card p-4 ring-1 ring-line">
                      <MascotAvatar mascot={r.mascot} />
                      <p className="flex-1 font-semibold">{r.nickname}</p>
                      <button type="button" onClick={() => void respond(r.id, true)}
                        className="inline-flex items-center gap-1 rounded-full bg-brand-emerald px-4 py-2 text-sm font-bold text-white hover:bg-brand-forest">
                        <Check className="h-4 w-4" aria-hidden /> Accept
                      </button>
                      <button type="button" onClick={() => void respond(r.id, false)}
                        className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-line hover:ring-red-400">
                        <X className="h-4 w-4" aria-hidden /> Decline
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-8">
              <h2 className="font-bold">Your friends ({friends.length})</h2>
              {friends.length === 0 ? (
                <div className="mt-3 rounded-3xl bg-card p-6 text-center ring-1 ring-line">
                  <p className="text-sm text-muted">No friends yet. Meet a stranger first.</p>
                  <Link to="/matching"
                    className="mt-4 inline-block rounded-full bg-brand-emerald px-6 py-2.5 font-bold text-white hover:bg-brand-forest">
                    FIND A STRANGER
                  </Link>
                </div>
              ) : (
                <ul className="mt-3 space-y-2">
                  {friends.map((f) => (
                    <li key={f.user_id} className="flex items-center gap-3 rounded-3xl bg-card p-4 ring-1 ring-line">
                      <MascotAvatar mascot={f.mascot} />
                      <div className="flex-1">
                        <p className="font-semibold">{f.nickname}</p>
                        <p className="text-xs text-muted">
                          Friends since {new Date(f.since).toLocaleDateString()}
                        </p>
                      </div>
                      <button type="button" onClick={() => void remove(f.user_id)}
                        className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-semibold text-red-400 ring-1 ring-line hover:ring-red-400">
                        <UserMinus className="h-4 w-4" aria-hidden /> Unfriend
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {outgoing.length > 0 && (
                <p className="mt-4 text-sm text-muted">
                  Waiting for {outgoing.map((r) => r.nickname).join(', ')} to accept.
                </p>
              )}
            </section>
            {notice && <p className="mt-5 rounded-2xl bg-card px-4 py-3 text-sm ring-1 ring-line">{notice}</p>}
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
