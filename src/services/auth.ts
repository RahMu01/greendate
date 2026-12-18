import { supabase } from '../lib/supabase'
import type { AnonymousIdentity } from '../types'
import { isAnonymousIdentity, randomIdentity } from '../utils/identity'

export interface AnonymousSession {
  userId: string
  identity: AnonymousIdentity
  /** True when this call created a brand-new anonymous user. */
  isNewUser: boolean
}

const identityKey = (userId: string) => `greendate-identity-${userId}`

/**
 * Identity is kept on-device, tied to the anonymous user id, so a page
 * refresh restores the same mascot/nickname. The server-side session record
 * (anonymous_sessions table) arrives with the Phase 4 schema; the real
 * identity is never stored here.
 */
function loadOrCreateIdentity(userId: string): AnonymousIdentity {
  try {
    const raw = window.localStorage.getItem(identityKey(userId))
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (isAnonymousIdentity(parsed)) return parsed
    }
  } catch {
    /* storage unavailable — fall through to a fresh identity */
  }
  const identity = randomIdentity()
  try {
    window.localStorage.setItem(identityKey(userId), JSON.stringify(identity))
  } catch {
    /* private mode: identity lasts for this page only */
  }
  return identity
}

function requireSupabase() {
  if (!supabase) {
    throw new Error('GreenDate backend is not configured yet. Please try again later.')
  }
  return supabase
}

/**
 * Returns the current anonymous session, creating one if needed.
 * No registration, email or student ID is ever required to chat.
 */
export async function ensureAnonymousSession(): Promise<AnonymousSession> {
  const client = requireSupabase()

  const { data: existing, error: sessionError } = await client.auth.getSession()
  if (sessionError) throw new Error(sessionError.message)
  if (existing.session?.user) {
    const userId = existing.session.user.id
    return { userId, identity: loadOrCreateIdentity(userId), isNewUser: false }
  }

  const { data, error } = await client.auth.signInAnonymously()
  if (error) {
    throw new Error(
      /anonymous/i.test(error.message)
        ? 'Anonymous sign-in is not enabled on the server yet. Please try again soon.'
        : error.message,
    )
  }
  if (!data.user) throw new Error('Anonymous sign-in did not return a user.')
  return { userId: data.user.id, identity: loadOrCreateIdentity(data.user.id), isNewUser: true }
}

/** Ends the anonymous session and forgets the on-device identity. */
export async function endAnonymousSession(userId?: string): Promise<void> {
  const client = requireSupabase()
  if (userId) {
    try {
      window.localStorage.removeItem(identityKey(userId))
    } catch {
      /* ignore */
    }
  }
  const { error } = await client.auth.signOut()
  if (error) throw new Error(error.message)
}
