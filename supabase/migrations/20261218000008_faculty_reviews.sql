-- GreenDate Faculty Reviews: anonymous student reviews of GUB faculty.
-- One review per user per faculty (updatable). Teaching-focused, no links.
create table if not exists public.faculty_reviews (
  id uuid primary key default gen_random_uuid(),
  faculty_key text not null check (char_length(faculty_key) between 3 and 120),
  reviewer_id uuid not null references auth.users(id) on delete cascade,
  reviewer_nickname text not null default 'Anonymous',
  teaching int not null check (teaching between 1 and 5),
  friendliness int not null check (friendliness between 1 and 5),
  marking int not null check (marking between 1 and 5),
  workload text not null default 'medium' check (workload in ('light','medium','heavy')),
  would_retake boolean not null default true,
  course_code text check (course_code is null or char_length(course_code) <= 20),
  body text not null default '' check (char_length(body) <= 500),
  status text not null default 'visible' check (status in ('visible','removed')),
  report_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (faculty_key, reviewer_id)
);
create index if not exists faculty_reviews_key_idx on public.faculty_reviews(faculty_key, created_at desc);
alter table public.faculty_reviews enable row level security;
drop policy if exists faculty_reviews_select_visible on public.faculty_reviews;
create policy faculty_reviews_select_visible on public.faculty_reviews
  for select to authenticated using (status = 'visible');
revoke insert, update, delete on public.faculty_reviews from authenticated, anon;
grant select on public.faculty_reviews to authenticated;

create or replace function public.submit_faculty_review(
  p_faculty_key text, p_teaching int, p_friendliness int, p_marking int,
  p_workload text, p_would_retake boolean, p_course_code text, p_body text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user(); v_nick text; v_id uuid;
begin
  if public.gd_is_banned(v_uid) then raise exception 'account suspended'; end if;
  if p_teaching not between 1 and 5 or p_friendliness not between 1 and 5 or p_marking not between 1 and 5 then
    raise exception 'ratings must be 1-5';
  end if;
  if coalesce(p_body,'') ~* '(https?://|www\.)' then raise exception 'links are not allowed in reviews'; end if;
  select nickname into v_nick from public.anonymous_sessions where user_id = v_uid;
  insert into public.faculty_reviews(faculty_key, reviewer_id, reviewer_nickname, teaching,
    friendliness, marking, workload, would_retake, course_code, body)
  values (p_faculty_key, v_uid, coalesce(v_nick,'Anonymous'), p_teaching, p_friendliness,
    p_marking, coalesce(p_workload,'medium'), coalesce(p_would_retake,true),
    nullif(trim(coalesce(p_course_code,'')),''), trim(coalesce(p_body,'')))
  on conflict (faculty_key, reviewer_id) do update set
    teaching = excluded.teaching, friendliness = excluded.friendliness,
    marking = excluded.marking, workload = excluded.workload,
    would_retake = excluded.would_retake, course_code = excluded.course_code,
    body = excluded.body, status = 'visible', updated_at = now()
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'saved', true);
end $$;

create or replace function public.faculty_review_stats()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'faculty_key', faculty_key, 'review_count', review_count,
    'avg_teaching', avg_teaching, 'avg_friendliness', avg_friendliness,
    'avg_marking', avg_marking, 'retake_pct', retake_pct
  )), '[]'::jsonb)
  from (
    select faculty_key, count(*) as review_count,
      round(avg(teaching)::numeric,1) as avg_teaching,
      round(avg(friendliness)::numeric,1) as avg_friendliness,
      round(avg(marking)::numeric,1) as avg_marking,
      round(100.0 * avg(case when would_retake then 1 else 0 end))::int as retake_pct
    from public.faculty_reviews where status = 'visible' group by faculty_key
  ) per_faculty;
$$;

create or replace function public.report_faculty_review(p_review_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  update public.faculty_reviews set report_count = report_count + 1
  where id = p_review_id and reviewer_id <> v_uid;
  return jsonb_build_object('reported', true);
end $$;

create or replace function public.admin_remove_faculty_review(p_review_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public.gd_require_user();
begin
  if not public.gd_is_admin(v_uid) then raise exception 'admin only'; end if;
  update public.faculty_reviews set status = 'removed' where id = p_review_id;
  insert into public.moderation_actions(admin_id, action, note)
  values (v_uid, 'action_report', 'removed faculty review ' || p_review_id::text);
  return jsonb_build_object('removed', true);
end $$;

revoke all on function public.submit_faculty_review(text,int,int,int,text,boolean,text,text),
  public.faculty_review_stats(), public.report_faculty_review(uuid),
  public.admin_remove_faculty_review(uuid) from public, anon;
grant execute on function public.submit_faculty_review(text,int,int,int,text,boolean,text,text),
  public.faculty_review_stats(), public.report_faculty_review(uuid),
  public.admin_remove_faculty_review(uuid) to authenticated;
