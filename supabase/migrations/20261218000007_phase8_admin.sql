-- GreenDate Phase 8: safety, moderation, admin, retention cleanup
-- Admin access is a server-side allowlist (admin_users). No admin is seeded:
-- the owner adds their own user id once via SQL (see supabase/README.md).
-- Admins see reports + minimal evidence (last messages of the reported
-- room), never unrestricted private chats. Every action is logged.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'moderator' check (role in ('moderator','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.user_sanctions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reason text,
  banned_until timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('dismiss_report','action_report','ban_user','unban_user','cleanup')),
  target_user_id uuid references auth.users(id) on delete set null,
  report_id uuid references public.reports(id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.user_sanctions enable row level security;
alter table public.moderation_actions enable row level security;
-- No client policies at all: RPC-only, admin-checked inside each function.
revoke all on public.admin_users, public.user_sanctions, public.moderation_actions
  from authenticated, anon;

create or replace function public.gd_is_admin(p_uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = p_uid);
$$;

create or replace function public.gd_is_banned(p_uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_sanctions
                 where user_id = p_uid
                   and (banned_until is null or banned_until > now()));
$$;

create or replace function public.am_i_admin()
returns boolean language plpgsql stable security definer set search_path = public as $$
begin return public.gd_is_admin(public.gd_require_user()); end $$;

create or replace function public.admin_list_reports()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  if not public.gd_is_admin(v_uid) then raise exception 'admin only'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', r.id, 'reason', r.reason, 'status', r.status, 'created_at', r.created_at,
      'reporter_id', r.reporter_id, 'reported_id', r.reported_id, 'room_id', r.room_id,
      'evidence', coalesce((
        select jsonb_agg(jsonb_build_object('sender_id', m.sender_id, 'body', m.body,
                                            'created_at', m.created_at) order by m.created_at)
        from (select * from public.chat_messages where room_id = r.room_id
              order by created_at desc limit 10) m), '[]'::jsonb)
    ) order by r.created_at desc)
    from public.reports r where r.status = 'open'
  ), '[]'::jsonb);
end $$;

create or replace function public.admin_action_report(
  p_report_id uuid, p_action text, p_ban_hours int default null, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user(); v_rep public.reports%rowtype;
begin
  if not public.gd_is_admin(v_uid) then raise exception 'admin only'; end if;
  if p_action not in ('dismiss_report','action_report') then
    raise exception 'invalid action';
  end if;
  update public.reports
  set status = case when p_action = 'dismiss_report' then 'dismissed' else 'actioned' end
  where id = p_report_id and status = 'open' returning * into v_rep;
  if v_rep.id is null then raise exception 'report not open'; end if;
  if p_action = 'action_report' and p_ban_hours is not null and p_ban_hours > 0 then
    insert into public.user_sanctions(user_id, reason, banned_until, created_by)
    values (v_rep.reported_id, 'report: ' || v_rep.reason,
            now() + make_interval(hours => p_ban_hours), v_uid)
    on conflict (user_id) do update
      set banned_until = excluded.banned_until, reason = excluded.reason,
          created_by = v_uid, created_at = now();
  end if;
  insert into public.moderation_actions(admin_id, action, target_user_id, report_id, note)
  values (v_uid, p_action, v_rep.reported_id, v_rep.id, p_note);
  return jsonb_build_object('done', true);
end $$;

-- Retention: ended rooms (and their messages, via cascade) older than
-- 30 days, expired/cancelled queue rows, and ended sessions are deleted.
-- Reported rooms are kept while their report is open. Run on a schedule
-- (pg_cron / external cron calling this RPC as an admin) in production.
create or replace function public.cleanup_old_data()
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user(); v_rooms int;
begin
  if not public.gd_is_admin(v_uid) then raise exception 'admin only'; end if;
  delete from public.chat_rooms r
  where r.status = 'ended' and r.ended_at < now() - interval '30 days'
    and not exists (select 1 from public.reports rep
                    where rep.room_id = r.id and rep.status = 'open');
  get diagnostics v_rooms = row_count;
  delete from public.waiting_queue
  where status in ('cancelled','expired') and updated_at < now() - interval '7 days';
  update public.anonymous_sessions set status = 'ended'
  where status = 'active' and last_seen_at < now() - interval '30 days';
  insert into public.moderation_actions(admin_id, action, note)
  values (v_uid, 'cleanup', 'deleted ' || v_rooms || ' old rooms');
  return jsonb_build_object('deleted_rooms', v_rooms);
end $$;

revoke all on function public.gd_is_admin(uuid), public.gd_is_banned(uuid)
  from public, anon, authenticated;
revoke all on function public.am_i_admin(), public.admin_list_reports(),
  public.admin_action_report(uuid, text, int, text), public.cleanup_old_data()
  from public, anon;
grant execute on function public.am_i_admin(), public.admin_list_reports(),
  public.admin_action_report(uuid, text, int, text), public.cleanup_old_data()
  to authenticated;

-- Ban + link enforcement inside the existing entry points:

create or replace function public.join_queue()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := public.gd_require_user();
  v_room uuid;
  v_candidate uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended(v_uid::text, 0));
  if public.gd_is_banned(v_uid) then raise exception 'account suspended'; end if;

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

revoke all on function public.join_queue(), public.send_message(uuid, text, uuid)
  from public, anon;
grant execute on function public.join_queue(), public.send_message(uuid, text, uuid)
  to authenticated;
