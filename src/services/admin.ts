import { supabase } from '../lib/supabase'

export interface AdminReport {
  id: string
  reason: string
  status: string
  created_at: string
  reporter_id: string
  reported_id: string
  room_id: string | null
  evidence: { sender_id: string; body: string; created_at: string }[]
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

export function amIAdmin(): Promise<boolean> {
  return rpc<boolean>('am_i_admin')
}

export function adminListReports(): Promise<AdminReport[]> {
  return rpc<AdminReport[]>('admin_list_reports')
}

export function adminActionReport(
  reportId: string,
  action: 'dismiss_report' | 'action_report',
  banHours?: number,
): Promise<unknown> {
  return rpc('admin_action_report', {
    p_report_id: reportId,
    p_action: action,
    p_ban_hours: banHours ?? null,
    p_note: null,
  })
}

export function cleanupOldData(): Promise<{ deleted_rooms: number }> {
  return rpc('cleanup_old_data')
}
