-- CS 61A — Admin Analytics: the report's blocks, one saved snippet each (Supabase SQL Editor, Shared).
-- Each query is the original block with a course filter added; the C88C report uses admin_analytics_c88c.sql,
-- which is this file with 'cs61a' replaced by 'c88c'. Read-only: nothing here changes data.
-- Copy one query (from its "-- ==" header to the next) into its snippet.


-- == Daily Active Users ==
SELECT
    day,
    COUNT(DISTINCT user_id) AS active_users
FROM public.activity_days
WHERE course = 'cs61a'
  AND day >=
    (now() AT TIME ZONE 'America/Los_Angeles')::date - 29
GROUP BY day
ORDER BY day;


-- == Sessions Overview ==
SELECT
  mode,
  COUNT(*) AS sessions_started,
  COUNT(*) FILTER (
    WHERE status = 'completed'
  ) AS sessions_completed,
  ROUND(
    100.0 * COUNT(*) FILTER (
      WHERE status = 'completed'
    ) / NULLIF(COUNT(*), 0),
    1
  ) AS completion_rate_pct
FROM public.practice_sessions
WHERE course = 'cs61a'
GROUP BY mode
ORDER BY mode;


-- == Most Practiced Exams ==
SELECT
  exam_id,
  COUNT(*) AS times_started,
  COUNT(*) FILTER (
    WHERE status = 'completed'
  ) AS times_completed,
  COUNT(DISTINCT user_id) AS unique_users
FROM public.practice_sessions
WHERE course = 'cs61a'
  AND mode = 'exam'
  AND exam_kind = 'full'
  AND exam_id IS NOT NULL
GROUP BY exam_id
ORDER BY times_started DESC;


-- == Popular Topics ==
SELECT
  topic,
  COUNT(*) AS parts_practiced,
  COUNT(DISTINCT qa.user_id) AS unique_users
FROM public.question_attempts AS qa
CROSS JOIN LATERAL unnest(qa.topics) AS topic
WHERE qa.course = 'cs61a'
  AND (
    qa.result <> 'unanswered'
    OR qa.checks > 0
  )
GROUP BY topic
ORDER BY parts_practiced DESC;


-- == Feature Usage ==
SELECT
  CASE event
    WHEN 'run_code' THEN 'Run Code'
    WHEN 'python_tutor' THEN 'Python Tutor'
    WHEN 'walkthrough_open' THEN 'Walkthrough'
    WHEN 'review_open' THEN 'Review'
    WHEN 'diagram_edit' THEN 'Environment Diagram'
    ELSE event
  END AS feature,
  SUM(count) AS total_uses,
  COUNT(DISTINCT user_id) AS unique_users
FROM public.feature_events
WHERE course = 'cs61a'
GROUP BY event
ORDER BY total_uses DESC;


-- == Learning Improvement - Sample Size ==
WITH first_attempts AS (
  SELECT DISTINCT ON (qa.user_id, qa.question_id)
    qa.user_id,
    qa.question_id,
    qa.topics,
    qa.first_check
  FROM public.question_attempts qa
  JOIN public.practice_sessions ps
    ON qa.session_id = ps.id
  WHERE ps.course = 'cs61a'
    AND ps.mode = 'practice'
    AND qa.first_check IN ('correct', 'incorrect')
  ORDER BY
    qa.user_id,
    qa.question_id,
    ps.started_at,
    qa.created_at,
    qa.session_id
),
student_topics AS (
  SELECT
    fa.user_id,
    topic,
    COUNT(*) AS new_questions
  FROM first_attempts fa
  CROSS JOIN LATERAL unnest(fa.topics) AS topic
  GROUP BY fa.user_id, topic
)
SELECT
  topic,
  COUNT(*) AS students,
  SUM(new_questions) AS new_question_attempts,
  COUNT(*) FILTER (
    WHERE new_questions >= 4
  ) AS students_with_4plus_questions
FROM student_topics
GROUP BY topic
ORDER BY new_question_attempts DESC;


-- == Learning Improvement - Early vs Late (practice) ==
WITH first_attempts AS (
  SELECT DISTINCT ON (qa.user_id, qa.question_id)
    qa.user_id,
    qa.question_id,
    qa.topics,
    qa.first_check,
    COALESCE(qa.first_checked_at, ps.started_at) AS practiced_at
  FROM public.question_attempts qa
  JOIN public.practice_sessions ps
    ON qa.session_id = ps.id
  WHERE ps.course = 'cs61a'
    AND ps.mode = 'practice'
    AND qa.first_check IN ('correct', 'incorrect')
  ORDER BY
    qa.user_id,
    qa.question_id,
    COALESCE(qa.first_checked_at, ps.started_at),
    qa.session_id
),
ranked AS (
  SELECT
    fa.user_id,
    topic,
    fa.question_id,
    fa.first_check,
    ROW_NUMBER() OVER (
      PARTITION BY fa.user_id, topic
      ORDER BY fa.practiced_at, fa.question_id
    ) AS question_number,
    COUNT(*) OVER (
      PARTITION BY fa.user_id, topic
    ) AS total_questions
  FROM first_attempts fa
  CROSS JOIN LATERAL unnest(fa.topics) AS topic
),
student_progress AS (
  SELECT
    user_id,
    topic,
    MAX(total_questions) AS questions,
    AVG(
      CASE WHEN first_check = 'correct' THEN 100.0 ELSE 0.0 END
    ) FILTER (
      WHERE question_number <= FLOOR(total_questions / 2.0)
    ) AS early_accuracy,
    AVG(
      CASE WHEN first_check = 'correct' THEN 100.0 ELSE 0.0 END
    ) FILTER (
      WHERE question_number > FLOOR(total_questions / 2.0)
    ) AS late_accuracy
  FROM ranked
  WHERE total_questions >= 4
  GROUP BY user_id, topic
)
SELECT
  topic,
  COUNT(*) AS students,
  ROUND(AVG(early_accuracy), 1) AS early_accuracy_pct,
  ROUND(AVG(late_accuracy), 1) AS late_accuracy_pct,
  ROUND(AVG(late_accuracy - early_accuracy), 1)
    AS improvement_pp
FROM student_progress
GROUP BY topic
ORDER BY improvement_pp DESC;


-- == Learning Improvement (practice + exam) ==
WITH tries AS (
  -- Practice: the first Check of a part in a set (correct / incorrect only)
  SELECT qa.user_id, qa.question_id, qa.topics, qa.session_id,
         qa.first_check AS result,
         COALESCE(qa.first_checked_at, ps.started_at) AS tried_at
  FROM public.question_attempts qa
  JOIN public.practice_sessions ps ON qa.session_id = ps.id
  WHERE ps.course = 'cs61a'
    AND ps.mode = 'practice'
    AND qa.first_check IN ('correct', 'incorrect')
  UNION ALL
  -- Exam: the automatic grade of a part in a submitted exam
  SELECT qa.user_id, qa.question_id, qa.topics, qa.session_id,
         qa.result,
         ps.completed_at AS tried_at
  FROM public.question_attempts qa
  JOIN public.practice_sessions ps ON qa.session_id = ps.id
  WHERE ps.course = 'cs61a'
    AND ps.mode = 'exam'
    AND ps.status = 'completed'
    AND qa.result IN ('correct', 'incorrect')
),
first_attempts AS (
  -- each question once: its first try ever, in either mode
  SELECT DISTINCT ON (user_id, question_id)
    user_id, question_id, topics, result AS first_check, tried_at AS practiced_at
  FROM tries
  ORDER BY user_id, question_id, tried_at, session_id
),
ranked AS (
  SELECT
    fa.user_id, topic, fa.question_id, fa.first_check, fa.practiced_at,
    ROW_NUMBER() OVER (PARTITION BY fa.user_id, topic ORDER BY fa.practiced_at, fa.question_id) AS question_number,
    COUNT(*) OVER (PARTITION BY fa.user_id, topic) AS total_questions
  FROM first_attempts fa
  CROSS JOIN LATERAL unnest(fa.topics) AS topic
),
split AS (
  -- the time of the last question in the early half; anything tried at that same moment stays early
  SELECT r.*,
    MAX(CASE WHEN question_number = FLOOR(total_questions / 2.0) THEN practiced_at END)
      OVER (PARTITION BY user_id, topic) AS cut_at
  FROM ranked r
),
student_progress AS (
  SELECT
    user_id, topic,
    MAX(total_questions) AS questions,
    AVG(CASE WHEN first_check = 'correct' THEN 100.0 ELSE 0.0 END)
      FILTER (WHERE practiced_at <= cut_at) AS early_accuracy,
    AVG(CASE WHEN first_check = 'correct' THEN 100.0 ELSE 0.0 END)
      FILTER (WHERE practiced_at > cut_at) AS late_accuracy
  FROM split
  WHERE total_questions >= 4
  GROUP BY user_id, topic
  HAVING COUNT(*) FILTER (WHERE practiced_at > cut_at) > 0  -- needs a later half (not one exam on its own)
)
SELECT
  topic,
  COUNT(*) AS students,
  ROUND(AVG(early_accuracy), 1) AS early_accuracy_pct,
  ROUND(AVG(late_accuracy), 1) AS late_accuracy_pct,
  ROUND(AVG(late_accuracy - early_accuracy), 1) AS improvement_pp
FROM student_progress
GROUP BY topic
ORDER BY improvement_pp DESC;


-- == Users per Course == (same query in both reports)
-- Students who practiced at least once, and active users over the last 7 and 30 days (Pacific time), per course.
-- A student who used both courses counts once in each.
SELECT
  CASE course WHEN 'cs61a' THEN 'CS 61A' WHEN 'c88c' THEN 'C88C' ELSE course END AS course,
  COUNT(DISTINCT user_id) AS students_practiced,
  COUNT(DISTINCT user_id) FILTER (
    WHERE day > (now() AT TIME ZONE 'America/Los_Angeles')::date - 7
  ) AS active_last_7_days,
  COUNT(DISTINCT user_id) FILTER (
    WHERE day > (now() AT TIME ZONE 'America/Los_Angeles')::date - 30
  ) AS active_last_30_days
FROM public.activity_days
GROUP BY 1
ORDER BY 1 DESC;
