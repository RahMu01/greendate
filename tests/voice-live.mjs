/**
 * GreenDate live voice-notes test.
 * Run AFTER applying supabase/migrations/20261225000010_voice_notes.sql:
 *   node tests/voice-live.mjs   (reads .env.local)
 * A+B match; A uploads a voice file + send_voice_message; B reads the
 * message and plays it via signed URL; outsider C cannot read, sign,
 * download or upload; duplicates dedupe; invalid duration/path rejected.
 *
 * Note: the uploaded bytes are fake (not real audio) — storage + RPC only
 * check mime type, size and path, which is what this test verifies.
 * Real recording/playback must be checked on actual phones.
 */
import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
import crypto from 'node:crypto'

const env = Object.fromEntries(
  fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .trim().split('\n').map((l) => {
      const i = l.indexOf('=')
      return [l.slice(0, i), l.slice(i + 1)]
    }),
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
const fakeAudio = () => new Blob([new Uint8Array(2048).fill(7)], { type: 'audio/webm' })

const A = await makeUser('panda', 'Voice Panda A')
const B = await makeUser('owl', 'Voice Owl B')
const C = await makeUser('fox', 'Voice Fox C')
await rpc(A, 'join_queue')
const matched = await rpc(B, 'join_queue')
const room = matched.room_id
check('A+B matched', matched.state === 'matched')

// A uploads + sends a voice note.
const clientId = crypto.randomUUID()
const path = `${room}/${A.id}/${clientId}.webm`
const { error: upError } = await A.sb.storage
  .from('voice-notes')
  .upload(path, fakeAudio(), { contentType: 'audio/webm', upsert: false })
check('A uploads voice file', !upError, upError?.message ?? '')
const sent = await rpc(A, 'send_voice_message', {
  p_room_id: room, p_audio_path: path, p_duration_ms: 2500, p_client_id: clientId,
})
check('A sends voice message', sent.kind === 'voice' && sent.audio_path === path && sent.duration_ms === 2500)

// Duplicate retry dedupes.
const dup = await rpc(A, 'send_voice_message', {
  p_room_id: room, p_audio_path: path, p_duration_ms: 2500, p_client_id: clientId,
})
check('Duplicate retry dedupes', dup.id === sent.id)

// B reads the message, signs a URL and downloads the file.
const { data: history } = await B.sb
  .from('chat_messages')
  .select('id, kind, audio_path, duration_ms')
  .eq('room_id', room)
check('B sees voice message in history',
  history?.length === 1 && history[0].kind === 'voice' && history[0].duration_ms === 2500)
const { data: signed, error: signError } = await B.sb.storage
  .from('voice-notes')
  .createSignedUrl(path, 3600)
check('B creates signed URL', !signError && Boolean(signed?.signedUrl), signError?.message ?? '')
if (signed?.signedUrl) {
  const res = await fetch(signed.signedUrl)
  const bytes = await res.arrayBuffer()
  check('B downloads voice file via signed URL', res.ok && bytes.byteLength === 2048, `HTTP ${res.status}`)
}

// Text messages still work and carry kind='text'.
const text = await rpc(B, 'send_message', {
  p_room_id: room, p_body: 'nice voice note!', p_client_id: crypto.randomUUID(),
})
check('Text message still works with kind text', text.kind === 'text' && text.audio_path === null)

// Outsider C: no read, no signed URL, no upload into the room.
const { data: stolen } = await C.sb.from('chat_messages').select('*').eq('room_id', room)
check('C cannot read messages (RLS)', Array.isArray(stolen) && stolen.length === 0)
const { data: cSigned, error: cSignError } = await C.sb.storage
  .from('voice-notes')
  .createSignedUrl(path, 3600)
check('C cannot create signed URL', Boolean(cSignError) || !cSigned?.signedUrl,
  cSignError?.message ?? '')
const { error: cUpError } = await C.sb.storage
  .from('voice-notes')
  .upload(`${room}/${C.id}/${crypto.randomUUID()}.webm`, fakeAudio(),
    { contentType: 'audio/webm', upsert: false })
check('C cannot upload into room path', Boolean(cUpError), cUpError?.message ?? '')
const { error: cRpcError } = await C.sb.rpc('send_voice_message', {
  p_room_id: room, p_audio_path: path, p_duration_ms: 2500, p_client_id: crypto.randomUUID(),
})
check('C cannot send voice into room', Boolean(cRpcError), cRpcError?.message ?? '')

// B cannot delete A's file (own-folder delete policy only).
await B.sb.storage.from('voice-notes').remove([path])
const { data: stillThere, error: stillError } = await B.sb.storage
  .from('voice-notes')
  .createSignedUrl(path, 60)
check('B cannot delete A voice file', !stillError && Boolean(stillThere?.signedUrl))

// Invalid duration rejected (file exists, so only duration can fail it).
const badDurId = crypto.randomUUID()
const badDurPath = `${room}/${A.id}/${badDurId}.webm`
await A.sb.storage.from('voice-notes')
  .upload(badDurPath, fakeAudio(), { contentType: 'audio/webm', upsert: false })
const { error: durError } = await A.sb.rpc('send_voice_message', {
  p_room_id: room, p_audio_path: badDurPath, p_duration_ms: 100, p_client_id: badDurId,
})
check('Invalid duration rejected', Boolean(durError), durError?.message ?? '')
await A.sb.storage.from('voice-notes').remove([badDurPath])

// Invalid path rejected (someone else's folder / wrong client id).
const { error: pathError } = await A.sb.rpc('send_voice_message', {
  p_room_id: room,
  p_audio_path: `${room}/${B.id}/${crypto.randomUUID()}.webm`,
  p_duration_ms: 2500,
  p_client_id: crypto.randomUUID(),
})
check('Invalid voice path rejected', Boolean(pathError), pathError?.message ?? '')

// Missing file rejected.
const missingId = crypto.randomUUID()
const { error: missingError } = await A.sb.rpc('send_voice_message', {
  p_room_id: room,
  p_audio_path: `${room}/${A.id}/${missingId}.webm`,
  p_duration_ms: 2500,
  p_client_id: missingId,
})
check('Missing voice file rejected', Boolean(missingError), missingError?.message ?? '')

for (const u of [A, B, C]) await u.sb.auth.signOut()
console.log(failures === 0 ? '\nALL VOICE TESTS PASSED' : `\n${failures} FAILURES`)
process.exit(failures === 0 ? 0 : 1)
