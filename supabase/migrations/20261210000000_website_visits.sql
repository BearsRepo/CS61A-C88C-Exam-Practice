-- Engaged time per visit: one row per visit to the app by a signed-in anonymous user (app/analytics.js).
-- Run once in the Supabase SQL Editor, after 20261207000000_course_tracking.sql. Additive only: one new table, its
-- guard trigger, policies and grants. It does not touch any existing table or row. One transaction.
--
-- A visit is engaged time in the app past the welcome page (Home, Practice, Exam, Review, My Progress): the tab is
-- visible and focused and the student clicked, typed, scrolled or touched in the last 60 seconds. A visit ends after
-- 30 minutes with no engaged time. Every second is filed under the course chosen on the page at that moment, so
-- active_seconds = cs61a_seconds + c88c_seconds and course figures never double-count.
-- Stored: the visit's random id, the anonymous user id, when it started and was last active (browser clock) and the
-- engaged seconds. Never stored: answers, code, notes, drawings, names, emails, IP addresses, user agents, pages.
-- Written by the student's own browser: approximate telemetry, not tamper-proof evidence.
--
-- Writes are idempotent: the browser sends running totals keyed by the visit id, and the guard keeps the larger
-- totals, so a retry, a second tab or a late send never adds time and never lowers it.
--
-- Size: about 150 bytes per row plus indexes (~250 bytes in all); 10,000 visits ≈ 2.5 MB. Nothing is deleted
-- automatically (see docs/engagement-analytics.md for an optional retention query).
-- Rollback: supabase/rollback/website_visits_rollback.sql.

begin;

create table public.website_visits (
  id             uuid primary key,                                  -- made in the browser (crypto.randomUUID)
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  started_at     timestamptz not null,                              -- browser clock: first engaged moment
  last_active_at timestamptz not null,                              -- browser clock: last engaged moment
  active_seconds integer not null default 0 check (active_seconds between 0 and 86400),
  cs61a_seconds  integer not null default 0 check (cs61a_seconds between 0 and 86400),
  c88c_seconds   integer not null default 0 check (c88c_seconds between 0 and 86400),
  created_at     timestamptz not null default now(),                -- server clock
  updated_at     timestamptz not null default now(),                -- server clock
  check (active_seconds = cs61a_seconds + c88c_seconds),
  check (last_active_at >= started_at),
  -- engaged time can't be longer than the visit itself (a little slack for the 5-second sampling)
  check (active_seconds <= extract(epoch from (last_active_at - started_at)) + 15)
);
comment on table public.website_visits is 'Engaged time per visit (signed-in anonymous users, past the welcome page), split by course. Client-reported telemetry.';

create index website_visits_started on public.website_visits (started_at);
create index website_visits_user    on public.website_visits (user_id, started_at);

-- Guard: identity and start never change; totals and last activity only move forward; browser timestamps must be
-- plausible (not in the future, and a visit started within the browser's 30-day retry window).
create function public.website_visits_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.id := old.id; new.user_id := old.user_id; new.started_at := old.started_at; new.created_at := old.created_at;
    new.last_active_at := greatest(old.last_active_at, new.last_active_at);
    if new.cs61a_seconds < old.cs61a_seconds or new.c88c_seconds < old.c88c_seconds then
      -- an older total (a stale tab, a late retry): keep the larger of each
      new.cs61a_seconds := greatest(old.cs61a_seconds, new.cs61a_seconds);
      new.c88c_seconds := greatest(old.c88c_seconds, new.c88c_seconds);
    end if;
    new.active_seconds := new.cs61a_seconds + new.c88c_seconds;
  else
    new.created_at := now();
    if new.started_at < now() - interval '31 days' then
      raise exception 'started_at is too old' using errcode = '22023';
    end if;
  end if;
  if new.started_at > now() + interval '10 minutes' or new.last_active_at > now() + interval '10 minutes' then
    raise exception 'timestamps in the future' using errcode = '22023';
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger website_visits_guard before insert or update on public.website_visits
  for each row execute function public.website_visits_guard();

-- ── Row Level Security: each signed-in (anonymous) user reads and writes only their own visits; no deletes ──
alter table public.website_visits enable row level security;
create policy "own visits: read"   on public.website_visits for select to authenticated using (user_id = (select auth.uid()));
create policy "own visits: add"    on public.website_visits for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own visits: update" on public.website_visits for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ── Privileges = Data API exposure: authenticated only (upsert needs select, insert, update); anon nothing ──
revoke all on public.website_visits from public, anon, authenticated;
grant select, insert, update on public.website_visits to authenticated;
revoke execute on function public.website_visits_guard() from public, anon, authenticated;

commit;

notify pgrst, 'reload schema';
