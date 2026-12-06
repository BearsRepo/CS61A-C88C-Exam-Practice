-- Course tracking: the Phase 2 usage tables record which course (CS 61A or C88C) each row belongs to.
-- Run once in the Supabase SQL Editor, after 20261115000000_phase2_usage_tracking.sql. One transaction: it either all
-- applies or nothing does. Nothing is deleted: every existing row is CS 61A data (C88C did not exist before this
-- change), so the new column's default, 'cs61a', is the right value for all of them.
--
-- What changes:
--   practice_sessions  + course: the course the practice set or exam was started in (sent by the browser; 'cs61a' if
--                      an older page sends none). It never changes after the row is created.
--   question_attempts  + course: always the course of its session (set here by the trigger; whatever the browser
--                      sends is ignored).
--   feature_events     + course: the course of its session when it has one (set by the trigger), otherwise what the
--                      browser sends.
--   activity_days      + course, and the key becomes (user_id, day, course): a student active in both courses on the
--                      same day is one active day in each.
--   finalize_session() writes the session's course. Its signature, owner and grants are unchanged.
-- Course ids are the same as in public.feedback: 'cs61a', 'c88c' (lower-case letters and digits).
--
-- Rollout: run this first, then deploy the site that sends course. Until a browser loads the new site, its
-- activity_days writes (which name the old key, user_id + day) are refused and dropped by that browser; every other
-- row keeps working and is filed as 'cs61a'. Rollback: supabase/rollback/course_tracking_rollback.sql.

begin;

-- ── The columns (existing rows get 'cs61a') ──
alter table public.practice_sessions add column course text not null default 'cs61a' check (course ~ '^[a-z0-9]{1,16}$');
alter table public.question_attempts add column course text not null default 'cs61a' check (course ~ '^[a-z0-9]{1,16}$');
alter table public.feature_events    add column course text not null default 'cs61a' check (course ~ '^[a-z0-9]{1,16}$');
alter table public.activity_days     add column course text not null default 'cs61a' check (course ~ '^[a-z0-9]{1,16}$');

comment on column public.practice_sessions.course is 'Course the set or exam was started in: cs61a or c88c. Never changes.';
comment on column public.question_attempts.course is 'Course of the session (set by question_attempts_guard).';
comment on column public.feature_events.course    is 'Course of the session, or of the page when there is no session.';
comment on column public.activity_days.course     is 'Course the student was active in that day (one row per user, day and course).';

-- ── Active days: one row per user, day and course ──
alter table public.activity_days drop constraint activity_days_pkey;
alter table public.activity_days add primary key (user_id, day, course);
comment on table public.activity_days is 'Phase 2 usage tracking: one row per user per day (America/Los_Angeles) per course with meaningful practice activity.';

create index practice_sessions_course_started on public.practice_sessions (course, started_at);
create index activity_days_course_day         on public.activity_days (course, day);

-- ── Guards: the Phase 2 functions, plus the course rules ──
-- Sessions: as before, and the course is fixed when the row is created.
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
  new.course := old.course; -- a session's course never changes
  new.active_seconds := greatest(old.active_seconds, new.active_seconds);
  new.last_activity_at := greatest(old.last_activity_at, new.last_activity_at);
  new.finalized_at := case when new.status = 'in_progress' then null else now() end;
  new.updated_at := now();
  return new;
end $$;

-- Part rows: as before, and the course is always the session's.
create or replace function public.question_attempts_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.practice_sessions s where s.id = new.session_id and s.status <> 'in_progress') then
    return case when tg_op = 'INSERT' then null else old end;
  end if;
  if tg_op = 'INSERT' then
    new.course := coalesce((select s.course from public.practice_sessions s where s.id = new.session_id), new.course);
    new.created_at := now(); new.updated_at := now();
    return new;
  end if;
  new.session_id := old.session_id; new.user_id := old.user_id; new.question_id := old.question_id;
  new.problem_id := old.problem_id; new.source_id := old.source_id; new.created_at := old.created_at;
  new.course := old.course;
  new.first_check := coalesce(old.first_check, new.first_check);
  new.first_checked_at := coalesce(old.first_checked_at, new.first_checked_at);
  new.checks := greatest(old.checks, new.checks);
  new.solution_viewed := old.solution_viewed or new.solution_viewed;
  new.updated_at := now();
  return new;
end $$;

-- Feature rows: as before, and the course is the session's when there is one (fixed after the row is created).
create or replace function public.feature_events_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.session_id is not null then
      new.course := coalesce((select s.course from public.practice_sessions s where s.id = new.session_id), new.course);
    end if;
    new.created_at := now(); new.updated_at := now();
    return new;
  end if;
  new.id := old.id; new.user_id := old.user_id; new.session_id := old.session_id; new.event := old.event;
  new.problem_id := old.problem_id; new.source_id := old.source_id; new.dedupe_key := old.dedupe_key;
  new.created_at := old.created_at; new.course := old.course;
  new.count := greatest(old.count, new.count);
  new.updated_at := now();
  return new;
end $$;

-- ── finalize_session(): as before, and the session row it creates carries the course ──
-- (Part rows get the session's course from question_attempts_guard.) CREATE OR REPLACE keeps the owner, SECURITY
-- DEFINER and the grants from Phase 2 (authenticated may execute it; anon may not).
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
  insert into public.practice_sessions (id, user_id, mode, exam_kind, exam_id, language, course, status, timed,
    question_groups, parts, started_at, last_activity_at, active_seconds)
  values (s.id, uid, s.mode, s.exam_kind, s.exam_id, s.language, coalesce(s.course, 'cs61a'), 'in_progress',
    coalesce(s.timed, false), s.question_groups, s.parts, s.started_at, s.last_activity_at, coalesce(s.active_seconds, 0))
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

commit;

-- Ask the Data API (PostgREST) to pick up the new columns and key now.
notify pgrst, 'reload schema';
