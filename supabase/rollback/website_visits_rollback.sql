-- Rollback for 20261210000000_website_visits.sql: removes the visits table and its guard. Deletes every visit row.
-- First set analytics.engagement: false in app/config.js and deploy, so browsers stop sending visits.
begin;
drop table if exists public.website_visits;
drop function if exists public.website_visits_guard();
commit;
notify pgrst, 'reload schema';
