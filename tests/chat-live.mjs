/**
 * GreenDate live realtime chat test (Phase 5).
 * Run: node tests/chat-live.mjs   (reads .env.local)
 * A+B match and exchange messages (incl. realtime delivery to B),
 * C cannot read/send in their room, duplicates dedupe, report + block work.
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
  const { error: e2 } = await sb.rpc('register_session', { p_mascot: mascot, p_nickname: nickname })
  if (e2) throw new Error(e2.message)
  return { sb, id: data.user.id }
}
const rpc = async (u, name, args) => {
  const { data, error } = await u.sb.rpc(name, args)
  if (error) throw new Error(`${name}: ${error.message}`)
  return data
}

const A = await makeUser('panda', 'Chat Panda A')
const B = await makeUser('owl', 'Chat Owl B')
const C = await makeUser('fox', 'Chat Fox C')
await rpc(A, 'join_queue')
const matched = await rpc(B, 'join_queue')
const room = matched.room_id
check('A+B matched', matched.state === 'matched')

// B listens realtime before A sends.
const received = new Promise((resolve) => {
  const ch = B.sb.channel(`room:${room}`)
    .on('postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `room_id=eq.${room}` },
      (payload) => resolve(payload.new))
    .subscribe()
  setTimeout(() => resolve(null), 15000)
  void ch
})
await new Promise((r) => setTimeout(r, 2500)) // let subscription establish

const clientId = crypto.randomUUID()
const sent = await rpc(A, 'send_message', { p_room_id: room, p_body: 'Assalamu alaikum, stranger!', p_client_id: clientId })
check('A sends message', sent.body === 'Assalamu alaikum, stranger!')
const rt = await received
check('B receives realtime', rt?.body === 'Assalamu alaikum, stranger!', rt ? rt.id.slice(0, 8) : 'timeout')

const dup = await rpc(A, 'send_message', { p_room_id: room, p_body: 'Assalamu alaikum, stranger!', p_client_id: clientId })
check('Duplicate retry dedupes', dup.id === sent.id)

const reply = await rpc(B, 'send_message', { p_room_id: room, p_body: '<script>alert(1)</script> hello', p_client_id: crypto.randomUUID() })
check('B replies (stored as plain text)', reply.body.startsWith('<script>'))

const { data: history } = await A.sb.from('chat_messages').select('*').eq('room_id', room).order('created_at')
check('History has exactly 2 messages in order', history?.length === 2 && history[0].id === sent.id)

// C is an outsider.
const { data: stolen } = await C.sb.from('chat_messages').select('*').eq('room_id', room)
check('C cannot read messages (RLS)', Array.isArray(stolen) && stolen.length === 0)
const { error: sendError } = await C.sb.rpc('send_message', { p_room_id: room, p_body: 'let me in', p_client_id: crypto.randomUUID() })
check('C cannot send into room', Boolean(sendError), sendError?.message ?? '')
const { error: directError } = await A.sb.from('chat_messages').insert({ room_id: room, sender_id: A.id, client_id: crypto.randomUUID(), body: 'direct insert' })
check('Direct insert blocked (RPC only)', Boolean(directError), directError?.code ?? '')

// Report + block.
await rpc(B, 'report_user', { p_room_id: room, p_reason: 'spam' })
const { data: myReports } = await B.sb.from('reports').select('*')
check('Report recorded for reporter', myReports?.length === 1 && myReports[0].reason === 'spam')
await rpc(B, 'block_partner', { p_room_id: room })
const aStatus = await rpc(A, 'get_match_status')
check('Block ends room for partner', aStatus.state === 'ended', JSON.stringify(aStatus))
const { error: afterEnd } = await A.sb.rpc('send_message', { p_room_id: room, p_body: 'still there?', p_client_id: crypto.randomUUID() })
check('Cannot send after room ended', Boolean(afterEnd))

for (const u of [A, B, C]) await u.sb.auth.signOut()
console.log(failures === 0 ? '\nALL CHAT TESTS PASSED' : `\n${failures} FAILURES`)
process.exit(failures === 0 ? 0 : 1)
