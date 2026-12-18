import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export interface ChatMessage {
  id: string
  room_id: string
  sender_id: string
  body: string
  created_at: string
}

export const REPORT_REASONS = [
  { id: 'harassment', label: 'Harassment' },
  { id: 'threats', label: 'Threats' },
  { id: 'spam', label: 'Spam' },
  { id: 'sexual_harassment', label: 'Sexual harassment' },
  { id: 'impersonation', label: 'Impersonation' },
  { id: 'scamming', label: 'Scamming' },
  { id: 'other', label: 'Other' },
] as const

function requireSupabase() {
  if (!supabase) throw new Error('GreenDate backend is not configured yet.')
  return supabase
}

export async function fetchMessages(roomId: string): Promise<ChatMessage[]> {
  const { data, error } = await requireSupabase()
    .from('chat_messages')
    .select('id, room_id, sender_id, body, created_at')
    .eq('room_id', roomId)
    .order('created_at', { ascending: true })
    .limit(200)
  if (error) throw new Error(error.message)
  return (data ?? []) as ChatMessage[]
}

/** Server validates participation, room state, length and rate limits. */
export async function sendMessage(roomId: string, body: string): Promise<ChatMessage> {
  const { data, error } = await requireSupabase().rpc('send_message', {
    p_room_id: roomId,
    p_body: body,
    p_client_id: crypto.randomUUID(),
  })
  if (error) throw new Error(error.message)
  return data as ChatMessage
}

export async function reportPartner(roomId: string, reason: string): Promise<void> {
  const { error } = await requireSupabase().rpc('report_user', {
    p_room_id: roomId,
    p_reason: reason,
  })
  if (error) throw new Error(error.message)
}

/** Blocks the partner (never matched again) and ends the room. */
export async function blockPartner(roomId: string): Promise<void> {
  const { error } = await requireSupabase().rpc('block_partner', { p_room_id: roomId })
  if (error) throw new Error(error.message)
}

/**
 * One Realtime channel per room: new messages (RLS-filtered), room-end
 * updates, and typing broadcasts. Typing is ephemeral — never stored.
 */
export function subscribeRoom(
  roomId: string,
  userId: string,
  handlers: {
    onMessage: (message: ChatMessage) => void
    onRoomEnded: () => void
    onTyping: (typing: boolean) => void
  },
): { sendTyping: (typing: boolean) => void; unsubscribe: () => void } {
  const client = requireSupabase()
  const channel: RealtimeChannel = client
    .channel(`room:${roomId}`, { config: { broadcast: { self: false } } })
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `room_id=eq.${roomId}` },
      (payload) => handlers.onMessage(payload.new as ChatMessage),
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'chat_rooms', filter: `id=eq.${roomId}` },
      (payload) => {
        if ((payload.new as { status?: string }).status === 'ended') handlers.onRoomEnded()
      },
    )
    .on('broadcast', { event: 'typing' }, (payload) => {
      const data = payload.payload as { user_id?: string; typing?: boolean }
      if (data.user_id && data.user_id !== userId) handlers.onTyping(Boolean(data.typing))
    })
    .subscribe()

  return {
    sendTyping: (typing: boolean) => {
      void channel.send({ type: 'broadcast', event: 'typing', payload: { user_id: userId, typing } })
    },
    unsubscribe: () => {
      void client.removeChannel(channel)
    },
  }
}
