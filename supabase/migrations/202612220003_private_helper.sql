create schema if not exists private;

create function private.owns_event_ticket(p_event_id uuid) returns boolean
language sql security definer stable set search_path = '' as $$
  select exists(select 1 from public.tickets t where t.event_id = p_event_id and t.user_id = auth.uid())
$$;
revoke all on function private.owns_event_ticket(uuid) from public;
grant usage on schema private to authenticated;
grant execute on function private.owns_event_ticket(uuid) to authenticated;

drop policy "ticket holder reads event" on public.events;
drop function public.owns_event_ticket(uuid);
create policy "ticket holder reads event" on public.events for select to authenticated using (private.owns_event_ticket(id));
