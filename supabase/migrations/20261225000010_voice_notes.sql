-- GreenDate voice notes: voice messages in anonymous chat.
-- Audio files live in a PRIVATE storage bucket; only the two room
-- participants can upload/read them (storage RLS), playback uses short-lived
-- signed URLs, and the message row is created RPC-only like text messages.
-- Path convention: {room_id}/{sender_id}/{client_id}.{ext}
-- Safe to paste into the Supabase SQL Editor; idempotent where reasonable.

-- ---------------------------------------------------------------- schema
alter table public.chat_messages
  add column if not exists kind text not null default 'text',
  add column if not exists audio_path text,
  add column if not exists duration_ms int;

alter table public.chat_messages alter column body set default '';

do $$
begin
  if not exists (select 1 from pg_constraint
                 where conname = 'chat_messages_kind_check'
                   and conrelid = 'public.chat_messages'::regclass) then
    alter table public.chat_messages
      add constraint chat_messages_kind_check check (kind in ('text', 'voice'));
  end if;
end $$;

-- Replace the text-only body check with a kind-aware one.
alter table public.chat_messages drop constraint if exists chat_messages_body_check;
alter table public.chat_messages drop constraint if exists chat_messages_kind_body_check;
alter table public.chat_messages
  add constraint chat_messages_kind_body_check check (
    (kind = 'text'
       and char_length(body) between 1 and 1000
       and audio_path is null
       and duration_ms is null)
    or
    (kind = 'voice'
       and body = ''
       and audio_path is not null
       and duration_ms between 300 and 60000)
  );

-- ---------------------------------------------------------------- bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voice-notes', 'voice-notes', false, 1048576,
        array['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/x-m4a'])
on conflict (id) do update
  set public = false,
      file_size_limit = 1048576,
      allowed_mime_types = array['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/mpeg', 'audio/x-m4a'];

-- Parse the room uuid out of a voice-note path. Returns null for malformed
-- names instead of raising, so storage policies never error on odd paths.
create or replace function public.gd_voice_path_room(p_name text)
returns uuid language sql immutable security definer set search_path = public as $$
  select case
    when p_name ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/'
    then split_part(p_name, '/', 1)::uuid
    else null
  end;
$$;
revoke all on function public.gd_voice_path_room(text) from public, anon;
grant execute on function public.gd_voice_path_room(text) to authenticated;

-- Storage RLS: upload only into your own folder of a room you belong to,
-- read only rooms you belong to, delete only your own files.
-- (gd_is_participant only ever answers for the caller: auth.uid().)
drop policy if exists voice_notes_insert on storage.objects;
create policy voice_notes_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'voice-notes'
    and (storage.foldername(name))[2] = auth.uid()::text
    and public.gd_is_participant(public.gd_voice_path_room(name), auth.uid())
  );

drop policy if exists voice_notes_select on storage.objects;
create policy voice_notes_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'voice-notes'
    and public.gd_is_participant(public.gd_voice_path_room(name), auth.uid())
  );

drop policy if exists voice_notes_delete on storage.objects;
create policy voice_notes_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'voice-notes'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

-- ---------------------------------------------------------------- RPCs
create or replace function public.send_voice_message(
  p_room_id uuid, p_audio_path text, p_duration_ms int, p_client_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := public.gd_require_user();
  v_msg public.chat_messages%rowtype;
begin
  if public.gd_is_banned(v_uid) then raise exception 'account suspended'; end if;
  if p_duration_ms is null or p_duration_ms not between 300 and 60000 then
    raise exception 'voice note must be 0.3-60 seconds';
  end if;
  if not exists (select 1 from public.chat_participants p
                 join public.chat_rooms r on r.id = p.room_id
                 where p.room_id = p_room_id and p.user_id = v_uid
                   and p.left_at is null and r.status = 'active') then
    raise exception 'not an active participant of this room';
  end if;
  -- path must be exactly {room}/{sender}/{client_id}.{audio ext}
  if p_audio_path is null
     or char_length(p_audio_path) > 200
     or p_audio_path !~ ('^' || p_room_id::text || '/' || v_uid::text || '/'
                         || p_client_id::text || '\.(webm|m4a|mp4|ogg|mp3)$') then
    raise exception 'invalid voice file path';
  end if;
  -- duplicate retry with same client_id returns the original message
  select * into v_msg from public.chat_messages
  where room_id = p_room_id and client_id = p_client_id;
  if found then
    return jsonb_build_object('id', v_msg.id, 'room_id', v_msg.room_id,
      'sender_id', v_msg.sender_id, 'body', v_msg.body, 'kind', v_msg.kind,
      'audio_path', v_msg.audio_path, 'duration_ms', v_msg.duration_ms,
      'created_at', v_msg.created_at);
  end if;
  -- the uploaded file must actually exist in the private bucket
  if not exists (select 1 from storage.objects
                 where bucket_id = 'voice-notes' and name = p_audio_path) then
    raise exception 'voice file not found';
  end if;
  -- rate limits: max 10 voice notes per 60 seconds, and the same overall
  -- message limit as text (20 per 10 seconds)
  if (select count(*) from public.chat_messages
      where sender_id = v_uid and kind = 'voice'
        and created_at > now() - interval '60 seconds') >= 10 then
    raise exception 'slow down: too many voice notes';
  end if;
  if (select count(*) from public.chat_messages
      where sender_id = v_uid and created_at > now() - interval '10 seconds') >= 20 then
    raise exception 'slow down: too many messages';
  end if;
  insert into public.chat_messages(room_id, sender_id, client_id, body, kind, audio_path, duration_ms)
  values (p_room_id, v_uid, p_client_id, '', 'voice', p_audio_path, p_duration_ms)
  returning * into v_msg;
  return jsonb_build_object('id', v_msg.id, 'room_id', v_msg.room_id,
    'sender_id', v_msg.sender_id, 'body', v_msg.body, 'kind', v_msg.kind,
    'audio_path', v_msg.audio_path, 'duration_ms', v_msg.duration_ms,
    'created_at', v_msg.created_at);
end $$;

revoke all on function public.send_voice_message(uuid, text, int, uuid) from public, anon;
grant execute on function public.send_voice_message(uuid, text, int, uuid) to authenticated;

-- send_message: identical guards to Phase 8 (ban + link enforcement, rate
-- limits, spam guard); only the returned json now also carries the voice
-- columns so the client has one message shape.
create or replace function public.send_message(p_room_id uuid, p_body text, p_client_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := public.gd_require_user();
  v_body text := trim(p_body);
  v_msg public.chat_messages%rowtype;
begin
  if public.gd_is_banned(v_uid) then raise exception 'account suspended'; end if;
  if v_body ~* '(https?://|www\.)' then raise exception 'links are not allowed in anonymous chat'; end if;
  if char_length(v_body) not between 1 and 1000 then
    raise exception 'message must be 1-1000 characters';
  end if;
  if not exists (select 1 from public.chat_participants p
                 join public.chat_rooms r on r.id = p.room_id
                 where p.room_id = p_room_id and p.user_id = v_uid
                   and p.left_at is null and r.status = 'active') then
    raise exception 'not an active participant of this room';
  end if;
  -- duplicate retry with same client_id returns the original message
  select * into v_msg from public.chat_messages
  where room_id = p_room_id and client_id = p_client_id;
  if found then
    return jsonb_build_object('id', v_msg.id, 'room_id', v_msg.room_id,
      'sender_id', v_msg.sender_id, 'body', v_msg.body, 'kind', v_msg.kind,
      'audio_path', v_msg.audio_path, 'duration_ms', v_msg.duration_ms,
      'created_at', v_msg.created_at);
  end if;
  -- rate limit: max 20 messages per 10 seconds
  if (select count(*) from public.chat_messages
      where sender_id = v_uid and created_at > now() - interval '10 seconds') >= 20 then
    raise exception 'slow down: too many messages';
  end if;
  -- spam guard: same text 5 times in 30 seconds
  if (select count(*) from public.chat_messages
      where sender_id = v_uid and body = v_body
        and created_at > now() - interval '30 seconds') >= 5 then
    raise exception 'slow down: repeated message';
  end if;
  insert into public.chat_messages(room_id, sender_id, client_id, body)
  values (p_room_id, v_uid, p_client_id, v_body)
  returning * into v_msg;
  return jsonb_build_object('id', v_msg.id, 'room_id', v_msg.room_id,
    'sender_id', v_msg.sender_id, 'body', v_msg.body, 'kind', v_msg.kind,
    'audio_path', v_msg.audio_path, 'duration_ms', v_msg.duration_ms,
    'created_at', v_msg.created_at);
end $$;

revoke all on function public.send_message(uuid, text, uuid) from public, anon;
grant execute on function public.send_message(uuid, text, uuid) to authenticated;

-- Retention cleanup: same behaviour/admin check as Phase 8, plus voice
-- files. Deleting storage.objects rows directly makes the files
-- unreachable through the Storage API (no metadata row = no signed URL,
-- no download), but the underlying blobs may be orphaned in the storage
-- backend until Supabase reclaims them — best effort, and far better than
-- leaving playable voice notes behind after their room is deleted.
-- Orphan uploads (uploaded but message never created) older than 30 days
-- are removed the same way.
create or replace function public.cleanup_old_data()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := public.gd_require_user();
  v_rooms int;
  v_files int;
  v_room_ids uuid[];
begin
  if not public.gd_is_admin(v_uid) then raise exception 'admin only'; end if;
  select array_agg(r.id) into v_room_ids
  from public.chat_rooms r
  where r.status = 'ended' and r.ended_at < now() - interval '30 days'
    and not exists (select 1 from public.reports rep
                    where rep.room_id = r.id and rep.status = 'open');
  if v_room_ids is not null then
    delete from storage.objects o
    using public.chat_messages m
    where o.bucket_id = 'voice-notes'
      and o.name = m.audio_path
      and m.room_id = any (v_room_ids);
    get diagnostics v_files = row_count;
    delete from public.chat_rooms where id = any (v_room_ids);
    get diagnostics v_rooms = row_count;
  else
    v_files := 0;
    v_rooms := 0;
  end if;
  -- orphan voice uploads never attached to a message
  delete from storage.objects o
  where o.bucket_id = 'voice-notes'
    and o.created_at < now() - interval '30 days'
    and not exists (select 1 from public.chat_messages m where m.audio_path = o.name);
  delete from public.waiting_queue
  where status in ('cancelled','expired') and updated_at < now() - interval '7 days';
  update public.anonymous_sessions set status = 'ended'
  where status = 'active' and last_seen_at < now() - interval '30 days';
  insert into public.moderation_actions(admin_id, action, note)
  values (v_uid, 'cleanup', 'deleted ' || v_rooms || ' old rooms');
  return jsonb_build_object('deleted_rooms', v_rooms, 'deleted_voice_files', v_files);
end $$;

revoke all on function public.cleanup_old_data() from public, anon;
grant execute on function public.cleanup_old_data() to authenticated;
