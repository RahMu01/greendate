import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
const env = Object.fromEntries(fs.readFileSync('.env.local','utf8').split('\n').filter(l=>l.includes('=')).map(l=>{const i=l.indexOf('=');return [l.slice(0,i),l.slice(i+1)]}))
const mk = () => createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
const a=mk(), b=mk()
for (const [name,c] of [['A',a],['B',b]]) {
  const ch=c.channel('greendate-presence',{config:{presence:{key:crypto.randomUUID()}}})
  ch.on('presence',{event:'sync'},()=>console.log(name,'count',Object.keys(ch.presenceState()).length))
  await new Promise(r=>ch.subscribe(async s=>{ if(s==='SUBSCRIBED'){ await ch.track({online_at:new Date().toISOString()}); r() }}))
}
await new Promise(r=>setTimeout(r,4000)); process.exit(0)
