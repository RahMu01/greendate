import { supabase } from '../lib/supabase'

export const IDENTITY_FIELDS = [
  { id: 'real_name', label: 'Real name' },
  { id: 'department', label: 'Department' },
  { id: 'batch', label: 'Batch' },
  { id: 'section', label: 'Section' },
  { id: 'nickname', label: 'Nickname' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'other_social', label: 'Other social' },
] as const

export type IdentityFieldId = (typeof IDENTITY_FIELDS)[number]['id']
export type IdentityProfile = Partial<Record<IdentityFieldId, string>>

export interface RevealRequestState {
  id: string
  status: 'pending' | 'accepted' | 'declined' | 'revoked'
  shared_fields: string[]
}

export interface RevealState {
  my_request: RevealRequestState | null
  partner_request: RevealRequestState | null
  partner_fields: IdentityProfile | null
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

export function getMyIdentityProfile(): Promise<IdentityProfile> {
  return rpc<IdentityProfile>('get_my_identity_profile')
}

export function saveIdentityProfile(profile: IdentityProfile): Promise<IdentityProfile> {
  return rpc<IdentityProfile>('save_identity_profile', { p_profile: profile })
}

export function requestReveal(roomId: string, fields: string[]): Promise<unknown> {
  return rpc('request_reveal', { p_room_id: roomId, p_fields: fields })
}

export function respondReveal(requestId: string, accept: boolean): Promise<unknown> {
  return rpc('respond_reveal', { p_request_id: requestId, p_accept: accept })
}

export function revokeReveal(roomId: string): Promise<unknown> {
  return rpc('revoke_reveal', { p_room_id: roomId })
}

export function getRevealState(roomId: string): Promise<RevealState> {
  return rpc<RevealState>('get_reveal_state', { p_room_id: roomId })
}
