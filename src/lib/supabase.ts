import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabaseConfigProblem, supabaseEnv } from './env'

/**
 * Single shared Supabase client for the whole app.
 *
 * It is `null` until a real GreenDate Supabase project is configured via
 * .env.local — the app must handle that state honestly instead of pretending
 * to be connected. Anonymous authentication is added in Phase 3.
 */
export const supabase: SupabaseClient | null = supabaseEnv
  ? createClient(supabaseEnv.url, supabaseEnv.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export { isSupabaseConfigured, supabaseConfigProblem }

export type SupabaseConnectionState =
  | { status: 'not-configured'; detail: string }
  | { status: 'reachable'; detail: string }
  | { status: 'unreachable'; detail: string }

/**
 * Verifies the configured project actually answers, without creating any
 * user or writing any data. Reading the current (possibly empty) session is
 * enough to prove the URL + anon key pair is accepted by the Auth API.
 */
export async function checkSupabaseConnection(): Promise<SupabaseConnectionState> {
  if (!supabase) {
    return {
      status: 'not-configured',
      detail: supabaseConfigProblem ?? 'Supabase is not configured.',
    }
  }
  try {
    const { error } = await supabase.auth.getSession()
    if (error) {
      return { status: 'unreachable', detail: error.message }
    }
    return {
      status: 'reachable',
      detail: 'Supabase Auth API answered. Anonymous sign-in is enabled in Phase 3.',
    }
  } catch (err) {
    return {
      status: 'unreachable',
      detail: err instanceof Error ? err.message : 'Network error reaching Supabase.',
    }
  }
}
