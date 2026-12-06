-- Course tracking: read-only checks. Safe to run any time in the SQL Editor; nothing here changes data or settings.
-- Run after 20261207000000_course_tracking.sql.

-- 1. The course column exists on the four tables. Expected: 4 rows, text, not null, default 'cs61a'.
select table_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public' and column_name = 'course'
  and table_name in ('practice_sessions', 'question_attempts', 'feature_events', 'activity_days')
order by 1;

-- 2. activity_days is keyed by user, day and course. Expected: user_id, day, course.
select a.attname as key_column
from pg_index i
join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any (i.indkey)
where i.indrelid = 'public.activity_days'::regclass and i.indisprimary
order by array_position(i.indkey, a.attnum);

-- 3. Rows per course. Before any C88C use, everything is cs61a.
select 'practice_sessions' as table_name, course, count(*) from public.practice_sessions group by course
union all select 'question_attempts', course, count(*) from public.question_attempts group by course
union all select 'feature_events', course, count(*) from public.feature_events group by course
union all select 'activity_days', course, count(*) from public.activity_days group by course
order by 1, 2;

-- 4. Part rows always have their session's course. Expected: 0.
select count(*) as mismatched_part_rows
from public.question_attempts a join public.practice_sessions s on s.id = a.session_id
where a.course <> s.course;

-- 5. Feature rows with a session have its course. Expected: 0.
select count(*) as mismatched_feature_rows
from public.feature_events f join public.practice_sessions s on s.id = f.session_id
where f.course <> s.course;

-- 6. Grants are unchanged (Phase 2): authenticated may execute finalize_session, anon may not.
select r.role, has_function_privilege(r.role, 'public.finalize_session(jsonb, jsonb)', 'EXECUTE') as can_execute
from (values ('anon'), ('authenticated')) as r (role);
