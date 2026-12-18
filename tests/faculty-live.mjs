import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'node:fs'
const env = Object.fromEntries(readFileSync('.env.local','utf8').split('\n').filter(Boolean).map(l=>l.split(/=(.*)/s).slice(0,2)))
const sb = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
const { data: auth, error: ae } = await sb.auth.signInAnonymously()
if (ae) throw ae
await sb.rpc('register_session', { p_mascot: 'owl', p_nickname: 'Test Owl' })
const key = 'cse-mr-syed-ahsanul-kabir'
let r = await sb.rpc('submit_faculty_review', { p_faculty_key: key, p_teaching: 5, p_friendliness: 4, p_marking: 4, p_workload: 'medium', p_would_retake: true, p_course_code: 'CSE 209', p_body: 'Test review — sir khub bhalo poran.' })
console.log('submit', r.error?.message ?? 'OK')
r = await sb.rpc('submit_faculty_review', { p_faculty_key: key, p_teaching: 5, p_friendliness: 5, p_marking: 4, p_workload: 'medium', p_would_retake: true, p_course_code: 'CSE 209', p_body: 'Updated test review.' })
console.log('update same user (no duplicate)', r.error?.message ?? 'OK')
const stats = await sb.rpc('faculty_review_stats')
console.log('stats', JSON.stringify(stats.data))
const list = await sb.from('faculty_reviews').select('reviewer_nickname,teaching,body').eq('faculty_key', key)
console.log('visible reviews', list.data?.length, list.data?.[0]?.body)
const direct = await sb.from('faculty_reviews').insert({ faculty_key: key, reviewer_id: auth.user.id, teaching: 1, friendliness: 1, marking: 1 })
console.log('direct insert blocked', direct.error ? 'YES' : 'NO')
