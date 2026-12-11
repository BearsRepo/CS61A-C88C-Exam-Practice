-- Engagement report: five read-only queries (Supabase SQL Editor). Nothing here changes data.
--
-- Parameters, in the `params` line at the top of each query:
--   course: 'all' (both courses), 'cs61a' or 'c88c'
--   days:   30 for the last 30 days (the default); NULL for all time
-- The window is in days back from now (UTC), the same for every query: visits by when they started, practice and
-- exam sessions by when they were completed. A visit or session is counted whole in the window it falls in.
--
-- Rules (see docs/engagement-analytics.md):
--   • Visit time (queries 1–3) comes from public.website_visits. A visit's seconds are split by the course chosen at
--     each moment, so 'all' = cs61a + c88c exactly, and nothing is counted twice. For one course, a visit or user
--     counts only if it has time in that course. Visits with no engaged time are left out (not counted as zero).
--   • Session time (queries 4–5) comes from public.practice_sessions.active_seconds (engaged time on that set's or
--     exam's question screens). Only COMPLETED sessions count (a finished practice set / a submitted exam): an
--     in-progress session's time is still growing, and discarded ones were abandoned. Completed sessions with
--     0 recorded seconds (e.g. finished before engaged time existed) are left out, and their number is shown.
--   • Every query returns its sample size. With no data the averages are NULL (shown empty), never 0.
-- Times are returned in seconds and as minutes.


-- == 1. Total Active Time ==
WITH params AS (SELECT 'all'::text AS course, 30::int AS days),
v AS (
  SELECT w.user_id,
         CASE p.course WHEN 'cs61a' THEN w.cs61a_seconds WHEN 'c88c' THEN w.c88c_seconds ELSE w.active_seconds END AS sec
  FROM public.website_visits w, params p
  WHERE p.days IS NULL OR w.started_at >= now() - make_interval(days => p.days)
)
SELECT (SELECT course FROM params) AS course,
       COALESCE((SELECT days::text FROM params), 'all time') AS window_days,
       SUM(sec) AS total_active_seconds,
       ROUND(SUM(sec) / 60.0, 1) AS total_active_minutes,
       COUNT(*) AS visits,
       COUNT(DISTINCT user_id) AS users
FROM v WHERE sec > 0;


-- == 2. Avg. Active Time per User ==
WITH params AS (SELECT 'all'::text AS course, 30::int AS days),
v AS (
  SELECT w.user_id,
         CASE p.course WHEN 'cs61a' THEN w.cs61a_seconds WHEN 'c88c' THEN w.c88c_seconds ELSE w.active_seconds END AS sec
  FROM public.website_visits w, params p
  WHERE p.days IS NULL OR w.started_at >= now() - make_interval(days => p.days)
)
SELECT (SELECT course FROM params) AS course,
       COALESCE((SELECT days::text FROM params), 'all time') AS window_days,
       COUNT(DISTINCT user_id) AS users,                                         -- sample size
       ROUND(SUM(sec)::numeric / NULLIF(COUNT(DISTINCT user_id), 0)) AS avg_seconds_per_user,
       ROUND(SUM(sec)::numeric / NULLIF(COUNT(DISTINCT user_id), 0) / 60, 1) AS avg_minutes_per_user
FROM v WHERE sec > 0;


-- == 3. Avg. Active Time per Visit ==
WITH params AS (SELECT 'all'::text AS course, 30::int AS days),
v AS (
  SELECT CASE p.course WHEN 'cs61a' THEN w.cs61a_seconds WHEN 'c88c' THEN w.c88c_seconds ELSE w.active_seconds END AS sec
  FROM public.website_visits w, params p
  WHERE p.days IS NULL OR w.started_at >= now() - make_interval(days => p.days)
)
SELECT (SELECT course FROM params) AS course,
       COALESCE((SELECT days::text FROM params), 'all time') AS window_days,
       COUNT(*) AS visits,                                                       -- sample size
       ROUND(AVG(sec)) AS avg_seconds_per_visit,
       ROUND(AVG(sec) / 60, 1) AS avg_minutes_per_visit
FROM v WHERE sec > 0;


-- == 4. Avg. Practice Session Time ==
WITH params AS (SELECT 'all'::text AS course, 30::int AS days),
s AS (
  SELECT ps.active_seconds
  FROM public.practice_sessions ps, params p
  WHERE ps.mode = 'practice' AND ps.status = 'completed'
    AND (p.course = 'all' OR ps.course = p.course)
    AND (p.days IS NULL OR ps.completed_at >= now() - make_interval(days => p.days))
)
SELECT (SELECT course FROM params) AS course,
       COALESCE((SELECT days::text FROM params), 'all time') AS window_days,
       COUNT(*) FILTER (WHERE active_seconds > 0) AS sessions,                   -- sample size
       COUNT(*) FILTER (WHERE active_seconds = 0) AS left_out_no_time,
       ROUND(AVG(active_seconds) FILTER (WHERE active_seconds > 0)) AS avg_seconds,
       ROUND(AVG(active_seconds) FILTER (WHERE active_seconds > 0) / 60, 1) AS avg_minutes
FROM s;


-- == 5. Avg. Exam Session Time ==
WITH params AS (SELECT 'all'::text AS course, 30::int AS days),
s AS (
  SELECT ps.active_seconds
  FROM public.practice_sessions ps, params p
  WHERE ps.mode = 'exam' AND ps.status = 'completed'
    AND (p.course = 'all' OR ps.course = p.course)
    AND (p.days IS NULL OR ps.completed_at >= now() - make_interval(days => p.days))
)
SELECT (SELECT course FROM params) AS course,
       COALESCE((SELECT days::text FROM params), 'all time') AS window_days,
       COUNT(*) FILTER (WHERE active_seconds > 0) AS sessions,                   -- sample size
       COUNT(*) FILTER (WHERE active_seconds = 0) AS left_out_no_time,
       ROUND(AVG(active_seconds) FILTER (WHERE active_seconds > 0)) AS avg_seconds,
       ROUND(AVG(active_seconds) FILTER (WHERE active_seconds > 0) / 60, 1) AS avg_minutes
FROM s;


-- == 6. Engagement Overview (all five metrics, one block) ==
-- One row each for all, cs61a and c88c: total, per user, per visit, practice and exam session averages in minutes,
-- then the sample sizes. Same rules as queries 1–5. Used as the "Engagement Overview" block in the Supabase report.
-- Window: the `days` value (30); for all time use 100000.
WITH params AS (SELECT 30 AS days),
courses(course) AS (VALUES ('all'), ('cs61a'), ('c88c')),
v AS (
  SELECT c.course, w.user_id,
         CASE c.course WHEN 'cs61a' THEN w.cs61a_seconds WHEN 'c88c' THEN w.c88c_seconds ELSE w.active_seconds END AS sec
  FROM public.website_visits w CROSS JOIN courses c, params p
  WHERE w.started_at >= now() - make_interval(days => p.days)
),
vs AS (
  SELECT course, SUM(sec) AS total_sec, COUNT(*) AS visits, COUNT(DISTINCT user_id) AS users
  FROM v WHERE sec > 0 GROUP BY course
),
ss AS (
  SELECT c.course,
         COUNT(*) FILTER (WHERE ps.mode = 'practice') AS practice_n,
         AVG(ps.active_seconds) FILTER (WHERE ps.mode = 'practice') AS practice_avg,
         COUNT(*) FILTER (WHERE ps.mode = 'exam') AS exam_n,
         AVG(ps.active_seconds) FILTER (WHERE ps.mode = 'exam') AS exam_avg
  FROM courses c
  JOIN public.practice_sessions ps ON (c.course = 'all' OR ps.course = c.course)
  CROSS JOIN params p
  WHERE ps.status = 'completed' AND ps.active_seconds > 0
    AND ps.completed_at >= now() - make_interval(days => p.days)
  GROUP BY c.course
)
SELECT c.course,
       ROUND(vs.total_sec / 60.0, 1)                          AS total_active_min,
       ROUND(vs.total_sec / 60.0 / NULLIF(vs.users, 0), 1)    AS avg_min_per_user,
       ROUND(vs.total_sec / 60.0 / NULLIF(vs.visits, 0), 1)   AS avg_min_per_visit,
       ROUND(ss.practice_avg / 60.0, 1)                       AS avg_practice_session_min,
       ROUND(ss.exam_avg / 60.0, 1)                           AS avg_exam_session_min,
       COALESCE(vs.users, 0)      AS users,
       COALESCE(vs.visits, 0)     AS visits,
       COALESCE(ss.practice_n, 0) AS practice_sessions,
       COALESCE(ss.exam_n, 0)     AS exam_sessions
FROM courses c
LEFT JOIN vs ON vs.course = c.course
LEFT JOIN ss ON ss.course = c.course
ORDER BY CASE c.course WHEN 'all' THEN 0 WHEN 'cs61a' THEN 1 ELSE 2 END;
