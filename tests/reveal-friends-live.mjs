/**
 * GreenDate live test: Phase 6 reveal consent + Phase 7 friendship + Phase 8 guards.
 * Run: node tests/reveal-friends-live.mjs (reads .env.local)
 */
import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
import crypto from 'node:crypto'

const env = Object.fromEntries(
  fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .trim().split('\n').map((l) => l.split('=')),
)
let failures = 0
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)
  if (!ok) failures++
}
async function makeUser(mascot, nickname) {
  const sb = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
  const { data, error } = await sb.auth.signInAnonymously()
  if (error) throw new Error(error.message)
  await sb.rpc('register_session', { p_mascot: mascot, p_nickname: nickname })
  return { sb, id: data.user.id }
}
const rpc = async (u, name, args) => {
  const { data, error } = await u.sb.rpc(name, args)
  if (error) throw new Error(`${name}: ${error.message}`)
  return data
}

const A = await makeUser('panda', 'Reveal Panda')
const B = await makeUser('owl', 'Reveal Owl')
const C = await makeUser('fox', 'Reveal Fox')
await rpc(A, 'save_identity_profile', { p_profile: { real_name: 'Test Person A', department: 'CSE', batch: '250', facebook: 'fb.com/testa' } })
await rpc(B, 'save_identity_profile', { p_profile: { real_name: 'Test Person B', department: 'EEE' } })
await rpc(A, 'join_queue')
const matched = await rpc(B, 'join_queue')
const room = matched.room_id
check('A+B matched', matched.state === 'matched')

// Before consent: B sees no fields.
let state = await rpc(B, 'get_reveal_state', { p_room_id: room })
check('No fields before reveal', !state.partner_fields && !state.partner_request)

// A offers real_name + department only (not facebook).
await rpc(A, 'request_reveal', { p_room_id: room, p_fields: ['real_name', 'department'] })
state = await rpc(B, 'get_reveal_state', { p_room_id: room })
check('Pending request visible, fields still hidden',
  state.partner_request?.status === 'pending' && !state.partner_fields)

// B accepts: sees exactly the chosen fields, not facebook/batch.
await rpc(B, 'respond_reveal', { p_request_id: state.partner_request.id, p_accept: true })
state = await rpc(B, 'get_reveal_state', { p_room_id: room })
check('Accepted: chosen fields only',
  state.partner_fields?.real_name === 'Test Person A' &&
  state.partner_fields?.department === 'CSE' &&
  !('facebook' in state.partner_fields) && !('batch' in state.partner_fields),
  JSON.stringify(state.partner_fields))

// Accepting did NOT reveal B to A.
const aState = await rpc(A, 'get_reveal_state', { p_room_id: room })
check('Accepting does not reveal accepter', !aState.partner_fields && aState.my_request?.status === 'accepted')

// C cannot read A's identity profile directly.
const { data: stolen } = await C.sb.from('identity_profiles').select('*').eq('user_id', A.id)
check('Outsider cannot read identity profile', Array.isArray(stolen) && stolen.length === 0)

// A revokes: fields hidden again.
await rpc(A, 'revoke_reveal', { p_room_id: room })
state = await rpc(B, 'get_reveal_state', { p_room_id: room })
check('Revoke hides fields again', !state.partner_fields)

// Friendship: A requests, B accepts, both list each other.
const fr = await rpc(A, 'request_friend', { p_room_id: room })
check('Friend request pending', fr.status === 'pending')
const incoming = await rpc(B, 'list_friend_requests')
check('B sees incoming request', incoming.length === 1 && incoming[0].incoming === true)
await rpc(B, 'respond_friend', { p_request_id: incoming[0].id, p_accept: true })
const aFriends = await rpc(A, 'list_friends')
const bFriends = await rpc(B, 'list_friends')
check('Mutual friendship listed both ways',
  aFriends[0]?.nickname === 'Reveal Owl' && bFriends[0]?.nickname === 'Reveal Panda')

// Phase 8 guards: link blocked, non-admin denied.
const { error: linkError } = await A.sb.rpc('send_message',
  { p_room_id: room, p_body: 'visit https://example.com now', p_client_id: crypto.randomUUID() })
check('Links blocked in anonymous chat', Boolean(linkError), linkError?.message ?? '')
const isAdmin = await rpc(A, 'am_i_admin')
check('Regular user is not admin', isAdmin === false)
const { error: adminError } = await A.sb.rpc('admin_list_reports')
check('Admin reports denied for non-admin', Boolean(adminError))

await rpc(A, 'unfriend', { p_user_id: B.id })
check('Unfriend works', (await rpc(A, 'list_friends')).length === 0)
await rpc(A, 'leave_room', { p_room_id: room })

for (const u of [A, B, C]) await u.sb.auth.signOut()
console.log(failures === 0 ? '\nALL REVEAL/FRIENDS TESTS PASSED' : `\n${failures} FAILURES`)
process.exit(failures === 0 ? 0 : 1)
