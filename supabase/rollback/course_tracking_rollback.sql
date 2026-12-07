-- Course tracking: rollback. Undoes 20261207000000_course_tracking.sql and puts the Phase 2 functions back exactly as
-- they were. It removes the course column from the four tables, so which course a row belonged to is lost.
--
-- activity_days goes back to one row per user and day. Where a student was active in both courses on the same day,
-- the CS 61A row is kept and the other is deleted (those days still count once, as before). Nothing else is deleted.
--
-- The safer alternative is to keep the columns: a site that does not send course still works with them (rows default
-- to 'cs61a'). Deploy the older site BEFORE running this, or its activity_days writes (which name the new key) fail.

begin;

-- the Phase 2 functions, unchanged (copied from 20261115000000_phase2_usage_tracking.sql)
create or replace function public.practice_sessions_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'completed' and (tg_op = 'INSERT' or old.status = 'in_progress')
     and current_user in ('anon', 'authenticated') then
    raise exception 'a session is completed only through finalize_session()' using errcode = '42501';
  end if;
  if tg_op = 'INSERT' then
    new.created_at := now(); new.updated_at := now();
    new.finalized_at := case when new.status = 'in_progress' then null else now() end;
    return new;
  end if;
  if old.status <> 'in_progress' then
    return old; -- final: nothing changes
  end if;
  new.id := old.id; new.user_id := old.user_id; new.mode := old.mode; new.exam_kind := old.exam_kind;
  new.exam_id := old.exam_id; new.started_at := old.started_at; new.created_at := old.created_at;
  new.active_seconds := greatest(old.active_seconds, new.active_seconds);
  new.last_activity_at := greatest(old.last_activity_at, new.last_activity_at);
  new.finalized_at := case when new.status = 'in_progress' then null else now() end;
  new.updated_at := now();
  return new;
end $$;

create or replace function public.question_attempts_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.practice_sessions s where s.id = new.session_id and s.status <> 'in_progress') then
    return case when tg_op = 'INSERT' then null else old end;
  end if;
  if tg_op = 'INSERT' then
    new.created_at := now(); new.updated_at := now();
    return new;
  end if;
  new.session_id := old.session_id; new.user_id := old.user_id; new.question_id := old.question_id;
  new.problem_id := old.problem_id; new.source_id := old.source_id; new.created_at := old.created_at;
  new.first_check := coalesce(old.first_check, new.first_check);
  new.first_checked_at := coalesce(old.first_checked_at, new.first_checked_at);
  new.checks := greatest(old.checks, new.checks);
  new.solution_viewed := old.solution_viewed or new.solution_viewed;
  new.updated_at := now();
  return new;
end $$;

create or replace function public.feature_events_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := now(); new.updated_at := now();
    return new;
  end if;
  new.id := old.id; new.user_id := old.user_id; new.session_id := old.session_id; new.event := old.event;
  new.problem_id := old.problem_id; new.source_id := old.source_id; new.dedupe_key := old.dedupe_key;
  new.created_at := old.created_at;
  new.count := greatest(old.count, new.count);
  new.updated_at := now();
  return new;
end $$;

create or replace function public.finalize_session(p_session jsonb, p_attempts jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  s public.practice_sessions;
  cur text;
  n integer;
  nd integer;
begin
  if uid is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if jsonb_typeof(p_attempts) is distinct from 'array' or jsonb_array_length(p_attempts) > 2000 then
    raise exception 'p_attempts must be an array of at most 2000 rows' using errcode = '22023';
  end if;
  s := jsonb_populate_record(null::public.practice_sessions, p_session);
  if s.id is null or s.status is distinct from 'completed' or s.completed_at is null then
    raise exception 'p_session must be a completed session with an id' using errcode = '22023';
  end if;

  -- 1. exists, then locked
  insert into public.practice_sessions (id, user_id, mode, exam_kind, exam_id, language, status, timed,
    question_groups, parts, started_at, last_activity_at, active_seconds)
  values (s.id, uid, s.mode, s.exam_kind, s.exam_id, s.language, 'in_progress', coalesce(s.timed, false),
    s.question_groups, s.parts, s.started_at, s.last_activity_at, coalesce(s.active_seconds, 0))
  on conflict do nothing; -- any key: under concurrency either unique index (id, or id + user_id) can report the clash
  select status into cur from public.practice_sessions where id = s.id and user_id = uid for update;
  if not found then raise exception 'session not found for this user' using errcode = '42501'; end if;

  -- 2. already final: nothing changes
  if cur <> 'in_progress' then return 'already_final'; end if;

  -- 3. one row per part, no duplicates
  select count(*), count(distinct x ->> 'question_id') into n, nd from jsonb_array_elements(p_attempts) x;
  if n <> nd or n <> s.parts then
    raise exception 'the snapshot must have exactly one row per part (% parts, % rows, % distinct)', s.parts, n, nd using errcode = '22023';
  end if;

  -- 4. final rows, then completed
  insert into public.question_attempts (session_id, user_id, question_id, problem_id, source_id, topics, auto_gradable,
    result, first_check, checks, solution_viewed, first_checked_at)
  select s.id, uid, a.question_id, a.problem_id, a.source_id, coalesce(a.topics, '{}'), a.auto_gradable,
    a.result, a.first_check, coalesce(a.checks, 0), coalesce(a.solution_viewed, false), a.first_checked_at
  from jsonb_populate_recordset(null::public.question_attempts, p_attempts) a
  on conflict (session_id, question_id) do update set
    topics = excluded.topics, auto_gradable = excluded.auto_gradable, result = excluded.result,
    first_check = excluded.first_check, checks = excluded.checks, solution_viewed = excluded.solution_viewed,
    first_checked_at = excluded.first_checked_at;
  select count(*) into n from public.question_attempts where session_id = s.id;
  if n <> s.parts then
    raise exception 'session has % part rows, expected %', n, s.parts using errcode = '22023';
  end if;
  update public.practice_sessions set
    status = 'completed', completed_at = s.completed_at, auto_submitted = coalesce(s.auto_submitted, false),
    timed = coalesce(s.timed, false), language = s.language, question_groups = s.question_groups, parts = s.parts,
    last_activity_at = s.last_activity_at, active_seconds = coalesce(s.active_seconds, 0), wall_seconds = s.wall_seconds
  where id = s.id and user_id = uid;
  return 'finalized';
end $$;

-- activity_days: back to one row per user and day
delete from public.activity_days a
using public.activity_days b
where a.user_id = b.user_id and a.day = b.day and a.course <> b.course
  and (b.course = 'cs61a' or (a.course <> 'cs61a' and a.course > b.course));
alter table public.activity_days drop constraint activity_days_pkey;
alter table public.activity_days add primary key (user_id, day);
comment on table public.activity_days is 'Phase 2 usage tracking: one row per user per day (America/Los_Angeles) with meaningful practice activity.';

drop index if exists public.practice_sessions_course_started;
drop index if exists public.activity_days_course_day;
alter table public.practice_sessions drop column course;
alter table public.question_attempts drop column course;
alter table public.feature_events    drop column course;
alter table public.activity_days     drop column course;

commit;
notify pgrst, 'reload schema';
