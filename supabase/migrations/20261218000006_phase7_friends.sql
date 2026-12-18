-- GreenDate Phase 7: mutual-consent friendship
-- Account linking is optional (Supabase Auth email upgrade in the app);
-- chatting and friendship never require an account.

create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references public.chat_rooms(id) on delete set null,
  requester_id uuid not null references auth.users(id) on delete cascade,
  target_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending','accepted','declined','cancelled')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  unique (requester_id, target_id),
  check (requester_id <> target_id)
);

create table if not exists public.friendships (
  user_a uuid not null references auth.users(id) on delete cascade,
  user_b uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_a, user_b),
  check (user_a < user_b)
);

alter table public.friend_requests enable row level security;
alter table public.friendships enable row level security;

drop policy if exists friend_req_select_involved on public.friend_requests;
create policy friend_req_select_involved on public.friend_requests
  for select to authenticated
  using (requester_id = auth.uid() or target_id = auth.uid());

drop policy if exists friendships_select_own on public.friendships;
create policy friendships_select_own on public.friendships
  for select to authenticated
  using (user_a = auth.uid() or user_b = auth.uid());

revoke insert, update, delete on public.friend_requests, public.friendships
  from authenticated, anon;
grant select on public.friend_requests, public.friendships to authenticated;

create or replace function public.request_friend(p_room_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user(); v_partner uuid; v_id uuid;
begin
  select user_id into v_partner from public.chat_participants
  where room_id = p_room_id and user_id <> v_uid limit 1;
  if v_partner is null or not public.gd_is_participant(p_room_id, v_uid) then
    raise exception 'not a participant of this room';
  end if;
  if exists (select 1 from public.blocks
             where (blocker_id = v_uid and blocked_id = v_partner)
                or (blocker_id = v_partner and blocked_id = v_uid)) then
    raise exception 'cannot add a blocked user';
  end if;
  if exists (select 1 from public.friendships
             where user_a = least(v_uid, v_partner) and user_b = greatest(v_uid, v_partner)) then
    return jsonb_build_object('status', 'already_friends');
  end if;
  -- if they already asked me, accepting is mutual: complete it now
  update public.friend_requests set status = 'accepted', responded_at = now()
  where requester_id = v_partner and target_id = v_uid and status = 'pending'
  returning id into v_id;
  if v_id is not null then
    insert into public.friendships(user_a, user_b)
    values (least(v_uid, v_partner), greatest(v_uid, v_partner)) on conflict do nothing;
    return jsonb_build_object('status', 'accepted');
  end if;
  insert into public.friend_requests(room_id, requester_id, target_id, status)
  values (p_room_id, v_uid, v_partner, 'pending')
  on conflict (requester_id, target_id) do update
    set status = 'pending', room_id = excluded.room_id, created_at = now(), responded_at = null
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'status', 'pending');
end $$;

create or replace function public.respond_friend(p_request_id uuid, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user(); v_req public.friend_requests%rowtype;
begin
  update public.friend_requests
  set status = case when p_accept then 'accepted' else 'declined' end, responded_at = now()
  where id = p_request_id and target_id = v_uid and status = 'pending'
  returning * into v_req;
  if v_req.id is null then raise exception 'no pending friend request for you'; end if;
  if p_accept then
    insert into public.friendships(user_a, user_b)
    values (least(v_uid, v_req.requester_id), greatest(v_uid, v_req.requester_id))
    on conflict do nothing;
  end if;
  return jsonb_build_object('status', v_req.status);
end $$;

create or replace function public.list_friends()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'user_id', other_id,
      'mascot', coalesce(s.mascot, 'panda'),
      'nickname', coalesce(s.nickname, 'Stranger'),
      'since', f.created_at) order by f.created_at desc)
    from public.friendships f
    cross join lateral (select case when f.user_a = v_uid then f.user_b else f.user_a end as other_id) o
    left join public.anonymous_sessions s on s.user_id = o.other_id
    where f.user_a = v_uid or f.user_b = v_uid
  ), '[]'::jsonb);
end $$;

create or replace function public.list_friend_requests()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', r.id, 'status', r.status, 'created_at', r.created_at,
      'incoming', r.target_id = v_uid,
      'mascot', coalesce(s.mascot, 'panda'),
      'nickname', coalesce(s.nickname, 'Stranger')) order by r.created_at desc)
    from public.friend_requests r
    left join public.anonymous_sessions s
      on s.user_id = case when r.target_id = v_uid then r.requester_id else r.target_id end
    where (r.requester_id = v_uid or r.target_id = v_uid) and r.status = 'pending'
  ), '[]'::jsonb);
end $$;

create or replace function public.unfriend(p_user_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  delete from public.friendships
  where user_a = least(v_uid, p_user_id) and user_b = greatest(v_uid, p_user_id);
  return jsonb_build_object('unfriended', true);
end $$;

revoke all on function public.request_friend(uuid), public.respond_friend(uuid, boolean),
  public.list_friends(), public.list_friend_requests(), public.unfriend(uuid)
  from public, anon;
grant execute on function public.request_friend(uuid), public.respond_friend(uuid, boolean),
  public.list_friends(), public.list_friend_requests(), public.unfriend(uuid)
  to authenticated;
