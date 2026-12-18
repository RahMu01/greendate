import { supabase } from '../lib/supabase'

export type FacultyStats = {
  faculty_key: string
  review_count: number
  avg_teaching: number
  avg_friendliness: number
  avg_marking: number
  retake_pct: number
}

export type FacultyReview = {
  id: string
  faculty_key: string
  reviewer_nickname: string
  teaching: number
  friendliness: number
  marking: number
  workload: 'light' | 'medium' | 'heavy'
  would_retake: boolean
  course_code: string | null
  body: string
  created_at: string
}

function client() {
  if (!supabase) throw new Error('Backend is not configured yet.')
  return supabase
}

export async function fetchFacultyStats(): Promise<Map<string, FacultyStats>> {
  const { data, error } = await client().rpc('faculty_review_stats')
  if (error) throw new Error(error.message)
  const map = new Map<string, FacultyStats>()
  for (const row of (data ?? []) as FacultyStats[]) map.set(row.faculty_key, row)
  return map
}

export async function fetchFacultyReviews(facultyKey: string): Promise<FacultyReview[]> {
  const { data, error } = await client()
    .from('faculty_reviews')
    .select('id,faculty_key,reviewer_nickname,teaching,friendliness,marking,workload,would_retake,course_code,body,created_at')
    .eq('faculty_key', facultyKey)
    .eq('status', 'visible')
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw new Error(error.message)
  return (data ?? []) as FacultyReview[]
}

export async function submitFacultyReview(input: {
  facultyKey: string
  teaching: number
  friendliness: number
  marking: number
  workload: string
  wouldRetake: boolean
  courseCode: string
  body: string
}): Promise<void> {
  const { error } = await client().rpc('submit_faculty_review', {
    p_faculty_key: input.facultyKey,
    p_teaching: input.teaching,
    p_friendliness: input.friendliness,
    p_marking: input.marking,
    p_workload: input.workload,
    p_would_retake: input.wouldRetake,
    p_course_code: input.courseCode,
    p_body: input.body,
  })
  if (error) throw new Error(error.message)
}

export async function reportFacultyReview(reviewId: string): Promise<void> {
  const { error } = await client().rpc('report_faculty_review', { p_review_id: reviewId })
  if (error) throw new Error(error.message)
}
