-- GreenDate Phase 4 fixes, found by live multi-user test 2026-12-18:
-- 1) participants RLS policy self-referenced its own table (recursion error
--    instead of a clean empty result). Use a security-definer helper.
-- 2) leave_room cancelled BOTH queue rows, so the partner saw 'idle'
--    instead of 'ended'. Only cancel the leaver's row.

create or replace function public.gd_is_participant(p_room_id uuid, p_uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.chat_participants
                 where room_id = p_room_id and user_id = p_uid);
$$;
revoke all on function public.gd_is_participant(uuid, uuid) from public, anon, authenticated;

drop policy if exists rooms_select_participant on public.chat_rooms;
create policy rooms_select_participant on public.chat_rooms
  for select to authenticated using (public.gd_is_participant(id, auth.uid()));

drop policy if exists participants_select_room on public.chat_participants;
create policy participants_select_room on public.chat_participants
  for select to authenticated using (public.gd_is_participant(room_id, auth.uid()));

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
  -- only the leaver's queue row; partner keeps 'matched' so they see 'ended'
  update public.waiting_queue set status = 'cancelled', updated_at = now()
  where room_id = p_room_id and user_id = v_uid;
  return jsonb_build_object('state','ended','room_id',p_room_id);
end $$;
revoke all on function public.leave_room(uuid) from public, anon;
grant execute on function public.leave_room(uuid) to authenticated;
