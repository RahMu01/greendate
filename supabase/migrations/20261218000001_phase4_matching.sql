-- GreenDate Phase 4: core schema, RLS, atomic matching engine
-- Apply in Supabase SQL Editor or via supabase db push.
-- Anonymous users use the `authenticated` role. No public SELECT policies.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- tables
create table if not exists public.anonymous_sessions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  mascot text not null check (mascot in ('panda','owl','cat','fox','rabbit','koala','penguin','tiger')),
  nickname text not null check (char_length(nickname) between 1 and 40),
  status text not null default 'active' check (status in ('active','ended')),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chat_rooms (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'active' check (status in ('active','ended')),
  created_at timestamptz not null default now(),
  ended_at timestamptz,
  ended_by uuid references auth.users(id) on delete set null
);

create table if not exists public.chat_participants (
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  primary key (room_id, user_id)
);
create index if not exists chat_participants_user_idx on public.chat_participants(user_id, joined_at desc);

create table if not exists public.waiting_queue (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'waiting' check (status in ('waiting','matched','cancelled','expired')),
  room_id uuid references public.chat_rooms(id) on delete set null,
  enqueued_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '2 minutes'),
  updated_at timestamptz not null default now()
);
create index if not exists waiting_queue_waiting_idx
  on public.waiting_queue(enqueued_at) where status = 'waiting';

create table if not exists public.blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

-- ---------------------------------------------------------------- RLS
alter table public.anonymous_sessions enable row level security;
alter table public.chat_rooms enable row level security;
alter table public.chat_participants enable row level security;
alter table public.waiting_queue enable row level security;
alter table public.blocks enable row level security;

drop policy if exists sessions_select_own on public.anonymous_sessions;
create policy sessions_select_own on public.anonymous_sessions
  for select to authenticated using (user_id = auth.uid());

drop policy if exists queue_select_own on public.waiting_queue;
create policy queue_select_own on public.waiting_queue
  for select to authenticated using (user_id = auth.uid());

drop policy if exists rooms_select_participant on public.chat_rooms;
create policy rooms_select_participant on public.chat_rooms
  for select to authenticated using (
    exists (select 1 from public.chat_participants p
            where p.room_id = chat_rooms.id and p.user_id = auth.uid())
  );

drop policy if exists participants_select_room on public.chat_participants;
create policy participants_select_room on public.chat_participants
  for select to authenticated using (
    exists (select 1 from public.chat_participants me
            where me.room_id = chat_participants.room_id and me.user_id = auth.uid())
  );

drop policy if exists blocks_all_own on public.blocks;
create policy blocks_all_own on public.blocks
  for all to authenticated
  using (blocker_id = auth.uid())
  with check (blocker_id = auth.uid());

-- Direct writes to queue/rooms/participants/sessions are RPC-only.
revoke insert, update, delete on public.anonymous_sessions, public.waiting_queue,
  public.chat_rooms, public.chat_participants from authenticated, anon;
grant select on public.anonymous_sessions, public.waiting_queue,
  public.chat_rooms, public.chat_participants to authenticated;
grant select, insert, delete on public.blocks to authenticated;

-- ---------------------------------------------------------------- helpers
create or replace function public.gd_require_user()
returns uuid language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  return v_uid;
end $$;

create or replace function public.gd_partner_json(p_room_id uuid, p_uid uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'user_id', p.user_id,
    'mascot', coalesce(s.mascot, 'panda'),
    'nickname', coalesce(s.nickname, 'Stranger'))
  from public.chat_participants p
  left join public.anonymous_sessions s on s.user_id = p.user_id
  where p.room_id = p_room_id and p.user_id <> p_uid
  limit 1;
$$;

-- ---------------------------------------------------------------- RPCs
create or replace function public.register_session(p_mascot text, p_nickname text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  if p_mascot not in ('panda','owl','cat','fox','rabbit','koala','penguin','tiger') then
    raise exception 'invalid mascot';
  end if;
  if char_length(trim(p_nickname)) not between 1 and 40 then
    raise exception 'invalid nickname';
  end if;
  insert into public.anonymous_sessions(user_id, mascot, nickname, status, last_seen_at, updated_at)
  values (v_uid, p_mascot, trim(p_nickname), 'active', now(), now())
  on conflict (user_id) do update
    set mascot = excluded.mascot, nickname = excluded.nickname,
        status = 'active', last_seen_at = now(), updated_at = now();
  return jsonb_build_object('user_id', v_uid, 'mascot', p_mascot, 'nickname', trim(p_nickname));
end $$;

create or replace function public.heartbeat()
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  update public.anonymous_sessions set last_seen_at = now(), updated_at = now()
  where user_id = v_uid;
  -- waiting users stay in queue while their tab heartbeats
  update public.waiting_queue set expires_at = now() + interval '2 minutes', updated_at = now()
  where user_id = v_uid and status = 'waiting';
end $$;

create or replace function public.join_queue()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := public.gd_require_user();
  v_room uuid;
  v_candidate uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text, 0));

  if not exists (select 1 from public.anonymous_sessions where user_id = v_uid and status = 'active') then
    raise exception 'register_session required before join_queue';
  end if;

  -- expire stale waiters (disconnected tabs)
  update public.waiting_queue set status = 'expired', updated_at = now()
  where status = 'waiting' and expires_at < now();

  -- already in an active room?
  select p.room_id into v_room
  from public.chat_participants p join public.chat_rooms r on r.id = p.room_id
  where p.user_id = v_uid and r.status = 'active' and p.left_at is null
  order by p.joined_at desc limit 1;
  if v_room is not null then
    return jsonb_build_object('state','matched','room_id',v_room,
      'partner', public.gd_partner_json(v_room, v_uid));
  end if;

  -- already waiting? refresh expiry, keep place
  if exists (select 1 from public.waiting_queue where user_id = v_uid and status = 'waiting') then
    update public.waiting_queue set expires_at = now() + interval '2 minutes', updated_at = now()
    where user_id = v_uid;
    return jsonb_build_object('state','waiting');
  end if;

  -- find the longest-waiting eligible stranger, atomically
  select q.user_id into v_candidate
  from public.waiting_queue q
  where q.status = 'waiting' and q.expires_at >= now() and q.user_id <> v_uid
    and not exists (select 1 from public.blocks b
      where (b.blocker_id = v_uid and b.blocked_id = q.user_id)
         or (b.blocker_id = q.user_id and b.blocked_id = v_uid))
    and not exists ( -- avoid immediate rematch with the same person (5 min)
      select 1 from public.chat_participants p1
      join public.chat_participants p2 on p2.room_id = p1.room_id
      join public.chat_rooms r on r.id = p1.room_id
      where p1.user_id = v_uid and p2.user_id = q.user_id
        and r.ended_at is not null and r.ended_at > now() - interval '5 minutes')
    and not exists (select 1 from public.chat_participants p
      join public.chat_rooms r on r.id = p.room_id
      where p.user_id = q.user_id and r.status = 'active' and p.left_at is null)
  order by q.enqueued_at asc
  for update of q skip locked
  limit 1;

  if v_candidate is null then
    insert into public.waiting_queue(user_id, status, room_id, enqueued_at, expires_at, updated_at)
    values (v_uid, 'waiting', null, now(), now() + interval '2 minutes', now())
    on conflict (user_id) do update
      set status = 'waiting', room_id = null, enqueued_at = now(),
          expires_at = now() + interval '2 minutes', updated_at = now();
    return jsonb_build_object('state','waiting');
  end if;

  insert into public.chat_rooms(status) values ('active') returning id into v_room;
  insert into public.chat_participants(room_id, user_id) values (v_room, v_uid), (v_room, v_candidate);
  update public.waiting_queue set status = 'matched', room_id = v_room, updated_at = now()
  where user_id = v_candidate;
  insert into public.waiting_queue(user_id, status, room_id, enqueued_at, expires_at, updated_at)
  values (v_uid, 'matched', v_room, now(), now() + interval '2 minutes', now())
  on conflict (user_id) do update
    set status = 'matched', room_id = v_room, updated_at = now();

  return jsonb_build_object('state','matched','room_id',v_room,
    'partner', public.gd_partner_json(v_room, v_uid));
end $$;

create or replace function public.get_match_status()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := public.gd_require_user();
  v_room uuid;
  v_q public.waiting_queue%rowtype;
begin
  select p.room_id into v_room
  from public.chat_participants p join public.chat_rooms r on r.id = p.room_id
  where p.user_id = v_uid and r.status = 'active' and p.left_at is null
  order by p.joined_at desc limit 1;
  if v_room is not null then
    return jsonb_build_object('state','matched','room_id',v_room,
      'partner', public.gd_partner_json(v_room, v_uid));
  end if;

  select * into v_q from public.waiting_queue where user_id = v_uid;
  if found and v_q.status = 'waiting' and v_q.expires_at >= now() then
    return jsonb_build_object('state','waiting');
  end if;
  if found and v_q.status = 'matched' then
    return jsonb_build_object('state','ended','room_id',v_q.room_id);
  end if;
  return jsonb_build_object('state','idle');
end $$;

create or replace function public.cancel_queue()
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  update public.waiting_queue set status = 'cancelled', updated_at = now()
  where user_id = v_uid and status = 'waiting';
  return jsonb_build_object('state','idle');
end $$;

create or replace function public.leave_room(p_room_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  if not exists (select 1 from public.chat_participants
                 where room_id = p_room_id and user_id = v_uid) then
    raise exception 'not a participant of this room';
  end if;
  update public.chat_rooms set status = 'ended', ended_at = coalesce(ended_at, now()), ended_by = v_uid
  where id = p_room_id and status = 'active';
  update public.chat_participants set left_at = coalesce(left_at, now())
  where room_id = p_room_id and user_id = v_uid;
  update public.waiting_queue set status = 'cancelled', updated_at = now()
  where room_id = p_room_id;
  return jsonb_build_object('state','ended','room_id',p_room_id);
end $$;

revoke all on function public.gd_require_user(), public.gd_partner_json(uuid, uuid) from public, anon, authenticated;
revoke all on function public.register_session(text, text), public.heartbeat(),
  public.join_queue(), public.get_match_status(), public.cancel_queue(),
  public.leave_room(uuid) from public, anon;
grant execute on function public.register_session(text, text), public.heartbeat(),
  public.join_queue(), public.get_match_status(), public.cancel_queue(),
  public.leave_room(uuid) to authenticated;

-- realtime for queue/room changes (RLS still applies)
do $$
begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'waiting_queue') then
    alter publication supabase_realtime add table public.waiting_queue;
  end if;
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chat_rooms') then
    alter publication supabase_realtime add table public.chat_rooms;
  end if;
end $$;
