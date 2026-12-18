-- GreenDate Phase 5: realtime chat messages + reports
-- Messages are RPC-insert only; participants read via RLS + Realtime.
-- Safe rendering is a frontend rule (text only, never raw HTML).

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  unique (room_id, client_id)
);
create index if not exists chat_messages_room_idx
  on public.chat_messages(room_id, created_at);
create index if not exists chat_messages_sender_idx
  on public.chat_messages(sender_id, created_at desc);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reported_id uuid not null references auth.users(id) on delete cascade,
  room_id uuid references public.chat_rooms(id) on delete set null,
  reason text not null check (reason in
    ('harassment','threats','spam','sexual_harassment','impersonation','scamming','other')),
  status text not null default 'open' check (status in ('open','reviewed','dismissed','actioned')),
  created_at timestamptz not null default now(),
  check (reporter_id <> reported_id)
);
create index if not exists reports_status_idx on public.reports(status, created_at);

alter table public.chat_messages enable row level security;
alter table public.reports enable row level security;

drop policy if exists messages_select_participant on public.chat_messages;
create policy messages_select_participant on public.chat_messages
  for select to authenticated using (public.gd_is_participant(room_id, auth.uid()));

drop policy if exists reports_select_own on public.reports;
create policy reports_select_own on public.reports
  for select to authenticated using (reporter_id = auth.uid());

revoke insert, update, delete on public.chat_messages, public.reports from authenticated, anon;
grant select on public.chat_messages, public.reports to authenticated;

-- ---------------------------------------------------------------- RPCs
create or replace function public.send_message(p_room_id uuid, p_body text, p_client_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := public.gd_require_user();
  v_body text := trim(p_body);
  v_msg public.chat_messages%rowtype;
begin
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
      'sender_id', v_msg.sender_id, 'body', v_msg.body, 'created_at', v_msg.created_at);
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
    'sender_id', v_msg.sender_id, 'body', v_msg.body, 'created_at', v_msg.created_at);
end $$;

create or replace function public.report_user(p_room_id uuid, p_reason text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := public.gd_require_user();
  v_partner uuid;
begin
  if p_reason not in ('harassment','threats','spam','sexual_harassment','impersonation','scamming','other') then
    raise exception 'invalid report reason';
  end if;
  select user_id into v_partner from public.chat_participants
  where room_id = p_room_id and user_id <> v_uid limit 1;
  if v_partner is null or not public.gd_is_participant(p_room_id, v_uid) then
    raise exception 'not a participant of this room';
  end if;
  insert into public.reports(reporter_id, reported_id, room_id, reason)
  values (v_uid, v_partner, p_room_id, p_reason);
  return jsonb_build_object('reported', true);
end $$;

create or replace function public.block_partner(p_room_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := public.gd_require_user();
  v_partner uuid;
begin
  select user_id into v_partner from public.chat_participants
  where room_id = p_room_id and user_id <> v_uid limit 1;
  if v_partner is null or not public.gd_is_participant(p_room_id, v_uid) then
    raise exception 'not a participant of this room';
  end if;
  insert into public.blocks(blocker_id, blocked_id) values (v_uid, v_partner)
  on conflict do nothing;
  return public.leave_room(p_room_id);
end $$;

revoke all on function public.send_message(uuid, text, uuid),
  public.report_user(uuid, text), public.block_partner(uuid) from public, anon;
grant execute on function public.send_message(uuid, text, uuid),
  public.report_user(uuid, text), public.block_partner(uuid) to authenticated;

do $$
begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chat_messages') then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
end $$;
