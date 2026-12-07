-- Feedback popup: star ratings and short comments (app/feedback.js).
-- Run once in the Supabase SQL Editor. Additive only: it creates one table, one trigger function, a policy and
-- grants. It does not touch Phase 1 or Phase 2 tables or any existing data. One transaction: all or nothing.
--
-- What is stored: the anonymous user id, a 1-5 star rating, an optional comment (at most 1000 characters), what
-- opened the popup (the Give Feedback button, the first finished set, or the 5th), the course, and the time.
-- Students can only ADD rows. They cannot read, change or delete them (not even their own); read them in the
-- Supabase dashboard (Table Editor or SQL Editor), which bypasses these rules.
--
-- Spam guard: one browser (anonymous user) can send at most 10 ratings per day; more are rejected.

begin;

create table public.feedback (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  rating      smallint not null check (rating between 1 and 5),
  comment     text check (char_length(comment) <= 1000),
  source      text not null check (source in ('manual', 'first_set', 'fifth_set')),
  course      text check (course ~ '^[a-z0-9]{1,16}$'),   -- e.g. 'cs61a', 'c88c'
  created_at  timestamptz not null default now()           -- server clock
);
comment on table public.feedback is 'Feedback popup: 1-5 star ratings and optional comments. Insert-only for students.';
create index feedback_created_at_idx on public.feedback (created_at desc);
create index feedback_user_day_idx on public.feedback (user_id, created_at);

-- Blank comments are stored as null, and at most 10 ratings per user per day.
create function public.feedback_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.comment := nullif(btrim(new.comment), '');
  new.created_at := now();
  if (select count(*) from public.feedback f
      where f.user_id = new.user_id and f.created_at > now() - interval '1 day') >= 10 then
    raise exception 'too many ratings today' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger feedback_guard before insert on public.feedback for each row execute function public.feedback_guard();

-- ── Row Level Security: a signed-in (anonymous) user may add rows as themselves; nothing else ──
alter table public.feedback enable row level security;
create policy "own feedback: add" on public.feedback for insert to authenticated with check (user_id = (select auth.uid()));

-- ── Privileges = Data API exposure: authenticated may INSERT only (no select, update or delete); anon nothing ──
revoke all on public.feedback from public, anon, authenticated;
grant insert (user_id, rating, comment, source, course) on public.feedback to authenticated;
revoke execute on function public.feedback_guard() from public, anon, authenticated;

commit;

-- Ask the Data API (PostgREST) to pick up the new table now.
notify pgrst, 'reload schema';
