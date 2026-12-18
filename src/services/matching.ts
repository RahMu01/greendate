import { supabase } from '../lib/supabase'
import type { AnonymousIdentity, MascotId } from '../types'

export interface PartnerIdentity {
  user_id: string
  mascot: MascotId
  nickname: string
}

export type MatchStatus =
  | { state: 'idle' }
  | { state: 'waiting' }
  | { state: 'matched'; room_id: string; partner: PartnerIdentity }
  | { state: 'ended'; room_id: string }

function requireSupabase() {
  if (!supabase) throw new Error('GreenDate backend is not configured yet.')
  return supabase
}

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await requireSupabase().rpc(name, args)
  if (error) throw new Error(error.message)
  return data as T
}

export async function registerSession(identity: AnonymousIdentity): Promise<void> {
  await rpc('register_session', { p_mascot: identity.mascot, p_nickname: identity.nickname })
}

export function joinQueue(): Promise<MatchStatus> {
  return rpc<MatchStatus>('join_queue')
}

export function getMatchStatus(): Promise<MatchStatus> {
  return rpc<MatchStatus>('get_match_status')
}

export function cancelQueue(): Promise<MatchStatus> {
  return rpc<MatchStatus>('cancel_queue')
}

export function leaveRoom(roomId: string): Promise<MatchStatus> {
  return rpc<MatchStatus>('leave_room', { p_room_id: roomId })
}

export async function heartbeat(): Promise<void> {
  await rpc('heartbeat')
}

/** Next = leave current room, then immediately rejoin the queue. */
export async function nextStranger(roomId: string): Promise<MatchStatus> {
  await leaveRoom(roomId)
  return joinQueue()
}
