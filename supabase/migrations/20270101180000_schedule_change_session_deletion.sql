-- Preserve published schedule notices when a session is removed.
alter table public.schedule_changes
drop constraint schedule_changes_session_id_fkey;
alter table public.schedule_changes
add constraint schedule_changes_session_id_fkey
foreign key (session_id) references public.sessions(id) on delete set null;
