-- Phase 4 fix 2: RLS policies calling gd_is_participant need EXECUTE for
-- the authenticated role, otherwise reads fail with 42501 instead of
-- returning an empty set. The function only ever answers for the caller.

create or replace function public.gd_is_participant(p_room_id uuid, p_uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p_uid = auth.uid() and exists (
    select 1 from public.chat_participants
    where room_id = p_room_id and user_id = p_uid);
$$;
revoke all on function public.gd_is_participant(uuid, uuid) from public, anon;
grant execute on function public.gd_is_participant(uuid, uuid) to authenticated;
