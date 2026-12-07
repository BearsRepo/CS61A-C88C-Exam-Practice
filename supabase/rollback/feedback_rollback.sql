-- Feedback popup: rollback. DESTRUCTIVE: it deletes every star rating and comment.
--
-- Export the ratings first if you want to keep them (Table Editor → feedback → Export to CSV).
-- After this, the popup still opens, but Submit shows "Couldn't send" and points to the Google Form.

begin;
drop table if exists public.feedback;
drop function if exists public.feedback_guard();
commit;
notify pgrst, 'reload schema';
