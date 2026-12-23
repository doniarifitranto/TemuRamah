-- Apply after core.sql. Payment and ticket writes remain server controlled.
alter table public.orders add column needs jsonb not null default '[]'::jsonb;
alter table public.orders add column consent_at timestamptz;
alter table public.orders add column expires_at timestamptz not null default (now() + interval '24 hours');
alter table public.events add column category text not null default 'Acara';
alter table public.events add column ticket_category text not null default 'Regular';
alter table public.events add column color text not null default '#dcebd8';
alter table public.schedule_changes add column starts_at timestamptz;
alter table public.schedule_changes add column area_id uuid references public.areas(id);
create table public.visitor_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  wishlist uuid[] not null default '{}',
  profile_needs text[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.visitor_preferences enable row level security;
grant select,insert,update,delete on public.visitor_preferences to authenticated;
create policy "own preferences" on public.visitor_preferences for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Published events can be read by visitors; private records stay with their owners.
drop policy "ticket parties read requests" on public.accessibility_requests;
create policy "ticket parties read requests" on public.accessibility_requests for select to authenticated using (
  exists(select 1 from public.tickets t where t.id = ticket_id and
    (t.user_id = (select auth.uid()) or exists(select 1 from public.events e where e.id = t.event_id and e.organizer_id = (select auth.uid()))))
);
create policy "owner posts schedule changes" on public.schedule_changes for insert to authenticated with check (
  created_by = (select auth.uid()) and exists(select 1 from public.events e where e.id = event_id and e.organizer_id = (select auth.uid()))
);
grant insert on public.schedule_changes to authenticated;
create policy "organizer reads event orders" on public.orders for select to authenticated using (
  exists(select 1 from public.events e where e.id = event_id and e.organizer_id = (select auth.uid()))
);
create function public.owns_event_ticket(p_event_id uuid) returns boolean
language sql security definer stable set search_path = '' as $$
  select exists(select 1 from public.tickets t where t.event_id = p_event_id and t.user_id = auth.uid())
$$;
revoke all on function public.owns_event_ticket(uuid) from public, anon;
grant execute on function public.owns_event_ticket(uuid) to authenticated;
create policy "ticket holder reads event" on public.events for select to authenticated using (public.owns_event_ticket(id));

create function public.guard_area_change() returns trigger language plpgsql set search_path = '' as $$
declare event_status text;
begin
  select status into event_status from public.events where id = old.event_id for update;
  if old.type = 'registration' and (tg_op = 'DELETE' or new.type <> 'registration' or new.event_id <> old.event_id)
    and event_status = 'Published'
    and not exists(select 1 from public.areas a where a.event_id = old.event_id and a.type = 'registration' and a.id <> old.id)
  then raise exception 'Published event requires a registration area'; end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
create trigger guard_area_change before update or delete on public.areas for each row execute function public.guard_area_change();

create function public.guard_session_time() returns trigger language plpgsql set search_path = '' as $$
declare e public.events;
begin
  select * into e from public.events where id = new.event_id for update;
  if new.starts_at < e.starts_at or new.ends_at > e.ends_at then raise exception 'Session must fit within event time'; end if;
  return new;
end $$;
create trigger guard_session_time before insert or update on public.sessions for each row execute function public.guard_session_time();
create function public.guard_event_sessions() returns trigger language plpgsql set search_path = '' as $$
begin
  if exists(select 1 from public.sessions s where s.event_id = new.id and (s.starts_at < new.starts_at or s.ends_at > new.ends_at))
    then raise exception 'Existing sessions must fit within event time'; end if;
  return new;
end $$;
create trigger guard_event_sessions before update of starts_at, ends_at on public.events for each row execute function public.guard_event_sessions();

create function public.create_checkout_order(p_event_id uuid, p_quantity integer, p_needs jsonb, p_consent boolean)
returns public.orders language plpgsql security definer set search_path = '' as $$
declare e public.events; reserved integer; result public.orders;
begin
  if auth.uid() is null then raise exception 'Sign in required' using errcode = '42501'; end if;
  if p_quantity not between 1 and 5 or jsonb_typeof(p_needs) <> 'array' or jsonb_array_length(p_needs) <> p_quantity then raise exception 'Invalid ticket request'; end if;
  if exists(select 1 from jsonb_array_elements(p_needs) value where jsonb_typeof(value) <> 'array'
    or exists(select 1 from jsonb_array_elements_text(value) need where need not in ('text','wheelchair','priority','assistance','interpreter','captioning','companion')))
    then raise exception 'Invalid accessibility request'; end if;
  if not p_consent and exists(select 1 from jsonb_array_elements(p_needs) value where jsonb_array_length(value) > 0)
    then raise exception 'Consent required'; end if;
  select * into e from public.events where id = p_event_id for update;
  if not found or e.status <> 'Published' or e.ends_at <= now() then raise exception 'Event unavailable'; end if;
  select coalesce(sum(quantity),0) into reserved from public.orders where event_id = e.id and
    (status = 'Paid' or (status = 'Pending' and expires_at > now()));
  if reserved + p_quantity > e.capacity then raise exception 'Capacity exceeded'; end if;
  insert into public.orders(user_id,event_id,quantity,amount,needs,consent_at)
    values(auth.uid(),e.id,p_quantity,(e.price + e.service_fee) * p_quantity,p_needs,case when p_consent then now() end)
    returning * into result;
  return result;
end $$;
revoke all on function public.create_checkout_order(uuid,integer,jsonb,boolean) from public, anon;
grant execute on function public.create_checkout_order(uuid,integer,jsonb,boolean) to authenticated;

create function public.complete_checkout_order(p_order_id uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders; ticket_id uuid; index integer;
begin
  if auth.role() <> 'service_role' then raise exception 'Server only' using errcode = '42501'; end if;
  select * into o from public.orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;
  if o.status = 'Paid' then return; end if;
  if o.status <> 'Pending' then return; end if;
  if p_status not in ('Paid','Failed','Expired') then raise exception 'Invalid status'; end if;
  update public.orders set status = p_status where id = o.id;
  if p_status <> 'Paid' then return; end if;
  for index in 0..o.quantity - 1 loop
    insert into public.tickets(order_id,event_id,user_id) values(o.id,o.event_id,o.user_id) returning id into ticket_id;
    if jsonb_array_length(o.needs -> index) > 0 then
      insert into public.accessibility_requests(ticket_id,needs,consent_at)
      select ticket_id,array(select jsonb_array_elements_text(o.needs -> index)),o.consent_at;
    end if;
  end loop;
end $$;
revoke all on function public.complete_checkout_order(uuid,text) from public, anon, authenticated;
grant execute on function public.complete_checkout_order(uuid,text) to service_role;
