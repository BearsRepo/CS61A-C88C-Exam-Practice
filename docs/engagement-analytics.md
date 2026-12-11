# Engagement analytics (website_visits)

How long signed-in anonymous students actively use the site, per visit and per course. Built on the Phase 2 usage
tracking (`app/analytics.js`, [supabase-phase2.md](supabase-phase2.md)): same anonymous sign-in, same send queue,
same idle rule. Off until `analytics.engagement: true` in `app/config.js`.

## What is measured

- **Engaged time**: the tab is visible and focused, and there was a click, key, scroll or touch in the last
  60 seconds (`analytics.idleSeconds`). Sampled every 5 seconds in the browser.
- **Where**: only past the welcome screen (Home, Practice, Exam, Review / results, My Progress / My History), and
  only once the anonymous sign-in is ready. The welcome page itself is never counted.
- **Visit**: engaged time with no gap longer than 30 minutes. It carries on across in-app navigation, refreshes and
  tabs (its state is in the `cs61a-analytics:v1` localStorage key).
- **Course**: each second goes to the course chosen on the page at that moment, so
  `active_seconds = cs61a_seconds + c88c_seconds` and course figures never double-count.
- **Two tabs**: only the focused tab counts, so the same moment is never counted twice.
- **Practice / exam session time** is the existing `practice_sessions.active_seconds`: engaged time on that set's or
  exam's question screens (not results or Review). An exam's value is final when it is submitted.

## How it is sent

The browser keeps running totals for the visit and queues one upsert (keyed by the visit id) about once a minute
while engaged, on leaving the tab and on closing / reloading. The send queue survives refreshes and offline use
(30 days) and retries with backoff. The database keeps the larger of the old and new totals, so a retry, a stale
tab or a late send never adds time. If a tab is closed before it sends, the totals are sent on the next visit to
the site from that browser. No request is made per second.

## Table

`public.website_visits` (migration `supabase/migrations/20261210000000_website_visits.sql`):

| column | |
|---|---|
| `id` | random visit id from the browser |
| `user_id` | the anonymous Supabase user (`auth.uid()`) |
| `started_at`, `last_active_at` | first and last engaged moment (browser clock) |
| `active_seconds` | total engaged seconds = `cs61a_seconds + c88c_seconds` |
| `cs61a_seconds`, `c88c_seconds` | engaged seconds per course |
| `created_at`, `updated_at` | server clock |

Checks: seconds 0–86,400; total = sum of the courses; engaged time no longer than the visit (+15 s); last activity
not before the start; nothing in the future (10-minute clock slack); a new visit started within the last 31 days.
On update the id, user and start never change, and totals and last activity only grow.

Access: Row Level Security, `authenticated` only (select / insert / update of the user's own rows), no deletes,
`anon` nothing. No functions are exposed. All of it is written by the student's browser, so treat it as approximate
telemetry, not tamper-proof evidence.

## Reports

`supabase/reports/engagement.sql` has the five queries. Each starts with
`WITH params AS (SELECT 'all'::text AS course, 30::int AS days)`:

- `course`: `'all'`, `'cs61a'` or `'c88c'`
- `days`: `30` (default, last 30 days) or `NULL` for **all time**

Rules:

- Visits are placed in the window by `started_at`; sessions by `completed_at`. Each is counted whole.
- Visits and users with no engaged time (in the chosen course) are left out, not counted as zero.
- Practice / exam averages use **completed sessions only** (finished practice sets, submitted exams). In-progress
  sessions are still growing and discarded ones were abandoned. Completed sessions with 0 seconds (for example from
  before engaged time existed) are left out; their number is shown as `left_out_no_time`.
- Every query returns its sample size. With no data the averages are `NULL`, never `0`.

Query 6, **Engagement Overview**, puts all five metrics for all / cs61a / c88c in one table (minutes, with sample
sizes). It is the block to add to a Supabase report: save it as a shared snippet, then **Add block** in the report.
The report's own date picker does not apply to it; its `days` value sets the window.

## Storage and retention

About 250 bytes per visit including indexes: 10,000 visits ≈ 2.5 MB, 100,000 ≈ 25 MB (Supabase Free includes
500 MB of database). One row per visit, not per minute.

Nothing is deleted automatically, the same as the other usage summaries (see the Privacy Policy, section 7). To keep
one year, an admin can run this in the SQL Editor:

```sql
delete from public.website_visits where started_at < now() - interval '365 days';
```

## Rollout

1. Run the migration in the Supabase SQL Editor.
2. Deploy the site (Privacy Policy updated, `engagement: false`): nothing is sent yet.
3. Set `analytics.engagement: true` in `app/config.js` and deploy.

Rollback: set `engagement: false` and deploy; to remove the data, run
`supabase/rollback/website_visits_rollback.sql`.
