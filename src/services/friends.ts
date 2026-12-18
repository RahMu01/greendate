import { supabase } from '../lib/supabase'
import type { MascotId } from '../types'

export interface Friend {
  user_id: string
  mascot: MascotId
  nickname: string
  since: string
}

export interface FriendRequest {
  id: string
  status: string
  created_at: string
  incoming: boolean
  mascot: MascotId
  nickname: string
}

function requireSupabase() {
  if (!supabase) throw new Error('GreenDate backend is not configured yet.')
  return supabase
}

async function rpc<T>(name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await requireSupabase().rpc(name, args)
  if (error) throw new Error(error.message)
  return data as T
}

export function requestFriend(roomId: string): Promise<{ status: string }> {
  return rpc('request_friend', { p_room_id: roomId })
}

export function respondFriend(requestId: string, accept: boolean): Promise<unknown> {
  return rpc('respond_friend', { p_request_id: requestId, p_accept: accept })
}

export function listFriends(): Promise<Friend[]> {
  return rpc<Friend[]>('list_friends')
}

export function listFriendRequests(): Promise<FriendRequest[]> {
  return rpc<FriendRequest[]>('list_friend_requests')
}

export function unfriend(userId: string): Promise<unknown> {
  return rpc('unfriend', { p_user_id: userId })
}

/**
 * Optional account linking: upgrade the anonymous user with an email.
 * Supabase sends a confirmation email; chatting never requires this.
 */
export async function linkEmailAccount(email: string): Promise<void> {
  const { error } = await requireSupabase().auth.updateUser({ email })
  if (error) throw new Error(error.message)
}
