/**
 * Central, typed access to frontend environment variables.
 *
 * Only VITE_-prefixed variables reach the browser. The Supabase anon key is
 * designed for browser use and is safe ONLY together with Row Level Security
 * policies (Phase 4). The service-role key must never appear in frontend
 * code or in any VITE_ variable.
 */

export interface SupabaseEnv {
  url: string
  anonKey: string
}

function clean(value: string | undefined): string {
  return (value ?? '').trim()
}

const url = clean(import.meta.env.VITE_SUPABASE_URL)
const anonKey = clean(import.meta.env.VITE_SUPABASE_ANON_KEY)

/** True only when both values are present and the URL looks like a Supabase URL. */
export const isSupabaseConfigured: boolean =
  url.length > 0 && anonKey.length > 0 && /^https:\/\/.+\.supabase\.co\/?$/.test(url)

/** The validated config, or null when Supabase is not connected yet. */
export const supabaseEnv: SupabaseEnv | null = isSupabaseConfigured
  ? { url: url.replace(/\/$/, ''), anonKey }
  : null

/** Human-readable reason, for setup screens. Never includes key material. */
export const supabaseConfigProblem: string | null = isSupabaseConfigured
  ? null
  : url.length === 0 || anonKey.length === 0
    ? 'VITE_SUPABASE_URL and/or VITE_SUPABASE_ANON_KEY are not set yet. Copy .env.example to .env.local and add the values from a separate GreenDate Supabase project.'
    : 'VITE_SUPABASE_URL does not look like a Supabase project URL (expected https://<project-ref>.supabase.co).'
