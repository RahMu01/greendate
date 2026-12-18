-- GreenDate Phase 6: identity reveal with per-direction, per-field consent
-- Private by default. Accepting a partner's reveal never reveals yours.
-- Only fields the owner selected are ever returned to the partner.

create table if not exists public.identity_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  real_name text check (char_length(real_name) <= 80),
  department text check (char_length(department) <= 80),
  batch text check (char_length(batch) <= 20),
  section text check (char_length(section) <= 20),
  nickname text check (char_length(nickname) <= 40),
  facebook text check (char_length(facebook) <= 200),
  instagram text check (char_length(instagram) <= 200),
  linkedin text check (char_length(linkedin) <= 200),
  other_social text check (char_length(other_social) <= 200),
  updated_at timestamptz not null default now()
);

create table if not exists public.reveal_requests (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  requester_id uuid not null references auth.users(id) on delete cascade,
  target_id uuid not null references auth.users(id) on delete cascade,
  shared_fields text[] not null,
  status text not null default 'pending'
    check (status in ('pending','accepted','declined','revoked')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  unique (room_id, requester_id),
  check (requester_id <> target_id)
);

alter table public.identity_profiles enable row level security;
alter table public.reveal_requests enable row level security;

drop policy if exists identity_select_own on public.identity_profiles;
create policy identity_select_own on public.identity_profiles
  for select to authenticated using (user_id = auth.uid());

drop policy if exists reveal_select_involved on public.reveal_requests;
create policy reveal_select_involved on public.reveal_requests
  for select to authenticated
  using (requester_id = auth.uid() or target_id = auth.uid());

revoke insert, update, delete on public.identity_profiles, public.reveal_requests
  from authenticated, anon;
grant select on public.identity_profiles, public.reveal_requests to authenticated;

create or replace function public.gd_reveal_fields()
returns text[] language sql immutable as $$
  select array['real_name','department','batch','section','nickname',
               'facebook','instagram','linkedin','other_social'];
$$;

create or replace function public.save_identity_profile(p_profile jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  insert into public.identity_profiles(user_id, real_name, department, batch, section,
    nickname, facebook, instagram, linkedin, other_social, updated_at)
  values (v_uid,
    nullif(trim(p_profile->>'real_name'), ''), nullif(trim(p_profile->>'department'), ''),
    nullif(trim(p_profile->>'batch'), ''), nullif(trim(p_profile->>'section'), ''),
    nullif(trim(p_profile->>'nickname'), ''), nullif(trim(p_profile->>'facebook'), ''),
    nullif(trim(p_profile->>'instagram'), ''), nullif(trim(p_profile->>'linkedin'), ''),
    nullif(trim(p_profile->>'other_social'), ''), now())
  on conflict (user_id) do update set
    real_name = excluded.real_name, department = excluded.department,
    batch = excluded.batch, section = excluded.section, nickname = excluded.nickname,
    facebook = excluded.facebook, instagram = excluded.instagram,
    linkedin = excluded.linkedin, other_social = excluded.other_social, updated_at = now();
  return public.get_my_identity_profile();
end $$;

create or replace function public.get_my_identity_profile()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user(); v_row public.identity_profiles%rowtype;
begin
  select * into v_row from public.identity_profiles where user_id = v_uid;
  if not found then return '{}'::jsonb; end if;
  return to_jsonb(v_row) - 'user_id' - 'updated_at';
end $$;

create or replace function public.request_reveal(p_room_id uuid, p_fields text[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user(); v_partner uuid; v_id uuid;
begin
  if p_fields is null or array_length(p_fields, 1) is null
     or not (p_fields <@ public.gd_reveal_fields()) then
    raise exception 'choose at least one valid field to share';
  end if;
  select user_id into v_partner from public.chat_participants
  where room_id = p_room_id and user_id <> v_uid limit 1;
  if v_partner is null or not public.gd_is_participant(p_room_id, v_uid) then
    raise exception 'not a participant of this room';
  end if;
  if not exists (select 1 from public.identity_profiles where user_id = v_uid) then
    raise exception 'save your identity profile first';
  end if;
  insert into public.reveal_requests(room_id, requester_id, target_id, shared_fields, status)
  values (p_room_id, v_uid, v_partner, p_fields, 'pending')
  on conflict (room_id, requester_id) do update
    set shared_fields = excluded.shared_fields, status = 'pending',
        created_at = now(), responded_at = null
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'status', 'pending', 'shared_fields', p_fields);
end $$;

create or replace function public.respond_reveal(p_request_id uuid, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user(); v_status text;
begin
  update public.reveal_requests
  set status = case when p_accept then 'accepted' else 'declined' end,
      responded_at = now()
  where id = p_request_id and target_id = v_uid and status = 'pending'
  returning status into v_status;
  if v_status is null then raise exception 'no pending reveal request for you'; end if;
  return jsonb_build_object('status', v_status);
end $$;

create or replace function public.revoke_reveal(p_room_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  update public.reveal_requests set status = 'revoked', responded_at = now()
  where room_id = p_room_id and requester_id = v_uid and status in ('pending','accepted');
  return jsonb_build_object('status', 'revoked');
end $$;

-- Returns my outgoing request, partner's incoming request, and the
-- partner's fields ONLY if I accepted their request (selected fields only).
create or replace function public.get_reveal_state(p_room_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_uid uuid := public.gd_require_user();
  v_mine public.reveal_requests%rowtype;
  v_theirs public.reveal_requests%rowtype;
  v_partner_fields jsonb := null;
  v_profile jsonb;
begin
  if not public.gd_is_participant(p_room_id, v_uid) then
    raise exception 'not a participant of this room';
  end if;
  select * into v_mine from public.reveal_requests
  where room_id = p_room_id and requester_id = v_uid;
  select * into v_theirs from public.reveal_requests
  where room_id = p_room_id and target_id = v_uid;
  if v_theirs.id is not null and v_theirs.status = 'accepted' then
    select to_jsonb(p) - 'user_id' - 'updated_at' into v_profile
    from public.identity_profiles p where p.user_id = v_theirs.requester_id;
    select jsonb_object_agg(key, value) into v_partner_fields
    from jsonb_each(coalesce(v_profile, '{}'::jsonb))
    where key = any(v_theirs.shared_fields) and value is not null and value <> 'null'::jsonb;
  end if;
  return jsonb_build_object(
    'my_request', case when v_mine.id is null then null else jsonb_build_object(
      'id', v_mine.id, 'status', v_mine.status, 'shared_fields', v_mine.shared_fields) end,
    'partner_request', case when v_theirs.id is null then null else jsonb_build_object(
      'id', v_theirs.id, 'status', v_theirs.status, 'shared_fields', v_theirs.shared_fields) end,
    'partner_fields', v_partner_fields);
end $$;

revoke all on function public.gd_reveal_fields() from public, anon, authenticated;
revoke all on function public.save_identity_profile(jsonb), public.get_my_identity_profile(),
  public.request_reveal(uuid, text[]), public.respond_reveal(uuid, boolean),
  public.revoke_reveal(uuid), public.get_reveal_state(uuid) from public, anon;
grant execute on function public.save_identity_profile(jsonb), public.get_my_identity_profile(),
  public.request_reveal(uuid, text[]), public.respond_reveal(uuid, boolean),
  public.revoke_reveal(uuid), public.get_reveal_state(uuid) to authenticated;
