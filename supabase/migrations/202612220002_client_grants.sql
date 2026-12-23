-- RLS limits visible rows; table grants allow the client roles to reach those policies.
grant select on public.events, public.areas, public.sessions to anon, authenticated;
grant insert, update, delete on public.events, public.areas, public.sessions to authenticated;
