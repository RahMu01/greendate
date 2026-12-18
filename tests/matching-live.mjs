/**
 * GreenDate live multi-user matching test (Phase 4, scenarios A/B/D/E).
 * Run: node tests/matching-live.mjs   (reads .env.local)
 * Creates 3 anonymous users against the real Supabase project.
 */
import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'

const env = Object.fromEntries(
  fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .trim().split('\n').map((l) => l.split('=')),
)

let failures = 0
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)
  if (!ok) failures++
}

async function makeUser(mascot, nickname) {
  const sb = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
  const { data, error } = await sb.auth.signInAnonymously()
  if (error) throw new Error(`anon sign-in: ${error.message}`)
  const { error: regError } = await sb.rpc('register_session', { p_mascot: mascot, p_nickname: nickname })
  if (regError) throw new Error(`register_session: ${regError.message}`)
  return { sb, id: data.user.id, nickname }
}

const rpc = async (user, name, args) => {
  const { data, error } = await user.sb.rpc(name, args)
  if (error) throw new Error(`${name}: ${error.message}`)
  return data
}

const A = await makeUser('panda', 'Test Panda A')
const B = await makeUser('owl', 'Test Owl B')
const C = await makeUser('fox', 'Test Fox C')
console.log('users:', A.id.slice(0, 8), B.id.slice(0, 8), C.id.slice(0, 8))

// Scenario A: A waits, B joins -> matched together; C waits alone.
const a1 = await rpc(A, 'join_queue')
check('A waits first', a1.state === 'waiting', JSON.stringify(a1))
const b1 = await rpc(B, 'join_queue')
check('B matches A', b1.state === 'matched' && b1.partner?.nickname === 'Test Panda A', JSON.stringify(b1))
const a2 = await rpc(A, 'get_match_status')
check('A sees same room + partner B', a2.state === 'matched' && a2.room_id === b1.room_id && a2.partner?.nickname === 'Test Owl B', JSON.stringify(a2))
const c1 = await rpc(C, 'join_queue')
check('C waits (room full)', c1.state === 'waiting', JSON.stringify(c1))

// Scenario E: C cannot read A/B room directly (RLS).
const { data: stolen } = await C.sb.from('chat_rooms').select('*').eq('id', b1.room_id)
check('C cannot read A/B room (RLS)', Array.isArray(stolen) && stolen.length === 0, JSON.stringify(stolen))
const { data: queueRows } = await C.sb.from('waiting_queue').select('*')
check('C sees only own queue row', queueRows?.length === 1 && queueRows[0].user_id === C.id)

// Scenario B: A disconnects; B sees ended; A rejoins -> matches C (not B again).
await rpc(A, 'leave_room', { p_room_id: b1.room_id })
const b2 = await rpc(B, 'get_match_status')
check('B sees conversation ended', b2.state === 'ended', JSON.stringify(b2))
const a3 = await rpc(A, 'join_queue')
check('A rematches with C, not B', a3.state === 'matched' && a3.partner?.nickname === 'Test Fox C', JSON.stringify(a3))
const b3 = await rpc(B, 'join_queue')
check('B waits (A busy, no double match)', b3.state === 'waiting', JSON.stringify(b3))

// Cancel + cleanup.
await rpc(B, 'cancel_queue')
const b4 = await rpc(B, 'get_match_status')
check('B cancel -> idle', b4.state === 'idle', JSON.stringify(b4))
await rpc(A, 'leave_room', { p_room_id: a3.room_id })

// Scenario D: block prevents matching.
const D = await makeUser('cat', 'Test Cat D')
await D.sb.from('blocks').insert({ blocker_id: D.id, blocked_id: B.id })
const d1 = await rpc(D, 'join_queue')
const b5 = await rpc(B, 'join_queue')
check('Blocked pair not matched', d1.state === 'waiting' && b5.state === 'waiting', `${JSON.stringify(d1)} ${JSON.stringify(b5)}`)
await rpc(D, 'cancel_queue')
await rpc(B, 'cancel_queue')

for (const u of [A, B, C, D]) await u.sb.auth.signOut()
console.log(failures === 0 ? '\nALL MATCHING TESTS PASSED' : `\n${failures} FAILURES`)
process.exit(failures === 0 ? 0 : 1)
