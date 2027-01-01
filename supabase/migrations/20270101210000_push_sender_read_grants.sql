-- The Edge Function uses the service role, which bypasses RLS but still needs
-- table privileges on tables created by these migrations.
grant select on public.events, public.schedule_changes to service_role;
