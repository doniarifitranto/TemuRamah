-- Integration scaffold. Apply only to a new Supabase project, then run isolation tests.
create table public.events (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references auth.users(id),
  name text not null check (length(trim(name)) > 0),
  description text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  time_zone text not null check (time_zone in ('Asia/Jakarta','Asia/Makassar','Asia/Jayapura')),
  city text not null,
  venue_name text not null,
  address text not null,
  price bigint not null check (price > 0),
  service_fee bigint not null default 5000 check (service_fee >= 0),
  capacity integer not null check (capacity > 0),
  status text not null default 'Draft' check (status in ('Draft','Published','Postponed','Cancelled','Ended')),
  accessibility jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create table public.areas (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  type text not null check (type in ('registration','main','seating','priority','restroom','accessible-restroom','quiet','food','first-aid','entrance','other')),
  accessible boolean not null default false,
  opening_hours text not null default '',
  facilities text[] not null default '{}',
  x double precision not null check (x >= 0),
  y double precision not null check (y >= 0),
  width double precision not null check (width > 0),
  height double precision not null check (height > 0),
  check (x + width <= 1 and y + height <= 1),
  unique (id, event_id)
);
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  area_id uuid not null,
  name text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  foreign key (area_id,event_id) references public.areas(id,event_id) on delete restrict
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  event_id uuid not null references public.events(id),
  quantity integer not null check (quantity between 1 and 5),
  amount bigint not null check (amount > 0),
  status text not null default 'Pending' check (status in ('Pending','Paid','Failed','Expired','Refunded')),
  created_at timestamptz not null default now(),
  unique (id,event_id,user_id)
);
create sequence public.ticket_number;
create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('TR-' || extract(year from now())::text || '-' || lpad(nextval('public.ticket_number')::text,8,'0')),
  order_id uuid not null,
  event_id uuid not null references public.events(id),
  user_id uuid not null references auth.users(id),
  status text not null default 'Valid' check (status in ('Valid','Used','Refunded','Cancelled')),
  used_at timestamptz,
  used_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  foreign key (order_id,event_id,user_id) references public.orders(id,event_id,user_id)
);
create table public.accessibility_requests (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null unique references public.tickets(id),
  needs text[] not null check (needs <@ array['text','wheelchair','priority','assistance','interpreter','captioning','companion']::text[]),
  consent_at timestamptz not null,
  status text not null default 'Received' check (status in ('Received','Confirmed','Can''t accommodate')),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table public.schedule_changes (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id),
  session_id uuid references public.sessions(id),
  message text not null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
create table public.check_in_audit (
  id bigint generated always as identity primary key,
  ticket_id uuid not null references public.tickets(id),
  actor_id uuid not null references auth.users(id),
  action text not null,
  created_at timestamptz not null default now()
);
create index tickets_event_idx on public.tickets(event_id);
create index tickets_user_idx on public.tickets(user_id);
create index events_organizer_idx on public.events(organizer_id);
create index areas_event_idx on public.areas(event_id);
create index sessions_event_idx on public.sessions(event_id);

alter table public.events enable row level security;
alter table public.areas enable row level security;
alter table public.sessions enable row level security;
alter table public.orders enable row level security;
alter table public.tickets enable row level security;
alter table public.accessibility_requests enable row level security;
alter table public.schedule_changes enable row level security;
alter table public.check_in_audit enable row level security;

create policy "published events or owned events" on public.events for select using (status = 'Published' or organizer_id = (select auth.uid()));
create policy "organizer creates own draft" on public.events for insert to authenticated with check (organizer_id = (select auth.uid()) and status = 'Draft' and service_fee = 5000);
create policy "organizer updates own event" on public.events for update to authenticated using (organizer_id = (select auth.uid())) with check (organizer_id = (select auth.uid()));
create policy "visible event areas" on public.areas for select using (exists (select 1 from public.events e where e.id = event_id));
create policy "owner manages areas" on public.areas for all to authenticated using (exists (select 1 from public.events e where e.id = event_id and e.organizer_id = (select auth.uid()))) with check (exists (select 1 from public.events e where e.id = event_id and e.organizer_id = (select auth.uid())));
create policy "visible event sessions" on public.sessions for select using (exists (select 1 from public.events e where e.id = event_id));
create policy "owner manages sessions" on public.sessions for all to authenticated using (exists (select 1 from public.events e where e.id = event_id and e.organizer_id = (select auth.uid()))) with check (exists (select 1 from public.events e where e.id = event_id and e.organizer_id = (select auth.uid())));
create policy "visitor reads own orders" on public.orders for select to authenticated using (user_id = (select auth.uid()));
create policy "visitor or event owner reads tickets" on public.tickets for select to authenticated using (user_id = (select auth.uid()) or exists (select 1 from public.events e where e.id = event_id and e.organizer_id = (select auth.uid())));
create policy "ticket parties read requests" on public.accessibility_requests for select to authenticated using (exists (select 1 from public.tickets t where t.id = ticket_id));
create policy "visitor submits own needs" on public.accessibility_requests for insert to authenticated with check (status = 'Received' and exists (select 1 from public.tickets t where t.id = ticket_id and t.user_id = (select auth.uid())));
create policy "event owner reads check in audit" on public.check_in_audit for select to authenticated using (exists (select 1 from public.tickets t join public.events e on e.id = t.event_id where t.id = ticket_id and e.organizer_id = (select auth.uid())));
create policy "visible schedule changes" on public.schedule_changes for select using (exists (select 1 from public.events e where e.id = event_id));
-- Orders, ticket issuance, status changes and audit writes are server-only.
revoke all on public.orders, public.tickets, public.accessibility_requests, public.check_in_audit, public.schedule_changes from anon, authenticated;
grant select on public.orders, public.tickets, public.accessibility_requests, public.check_in_audit, public.schedule_changes to authenticated;
grant insert (ticket_id,needs,consent_at) on public.accessibility_requests to authenticated;

create function public.guard_event_update() returns trigger language plpgsql set search_path = '' as $$
declare feature text;
begin
  if new.organizer_id <> old.organizer_id then raise exception 'Organizer cannot change'; end if;
  if new.service_fee <> old.service_fee then raise exception 'Service fee is platform managed'; end if;
  if new.price <> old.price and exists(select 1 from public.tickets where event_id = old.id) then raise exception 'Price is locked after first ticket'; end if;
  if new.status = 'Published' then
    foreach feature in array array['wheelchair','interpreter','captioning','quiet','restroom','visual'] loop
      if jsonb_typeof(new.accessibility -> feature -> 'available') is distinct from 'boolean' then raise exception 'Complete accessibility checklist'; end if;
    end loop;
    if not exists(select 1 from public.areas where event_id = new.id and type = 'registration') then raise exception 'Registration area required'; end if;
  end if;
  return new;
end $$;
create trigger guard_event_update before update on public.events for each row execute function public.guard_event_update();

create function public.check_in(p_event_id uuid, p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare ticket public.tickets; needs text[];
begin
  if not exists(select 1 from public.events e where e.id = p_event_id and e.organizer_id = auth.uid()) then raise exception 'Not authorized' using errcode = '42501'; end if;
  select * into ticket from public.tickets where code = upper(trim(p_code)) for update;
  if not found then return jsonb_build_object('result','NotFound'); end if;
  if ticket.event_id <> p_event_id then return jsonb_build_object('result','WrongEvent'); end if;
  if ticket.status not in ('Valid','Used') then return jsonb_build_object('result',ticket.status); end if;
  select r.needs into needs from public.accessibility_requests r where r.ticket_id = ticket.id;
  if ticket.status = 'Used' then return jsonb_build_object('result','AlreadyUsed','usedAt',ticket.used_at,'needs',coalesce(needs,'{}')); end if;
  if not exists(select 1 from public.events where id = p_event_id and status = 'Published' and ends_at > now()) then return jsonb_build_object('result','EventUnavailable'); end if;
  update public.tickets set status = 'Used', used_at = now(), used_by = auth.uid() where id = ticket.id;
  insert into public.check_in_audit(ticket_id,actor_id,action) values(ticket.id,auth.uid(),'check-in');
  return jsonb_build_object('result','Valid','usedAt',now(),'needs',coalesce(needs,'{}'));
end $$;
revoke all on function public.check_in(uuid,text) from public, anon;
grant execute on function public.check_in(uuid,text) to authenticated;

create function public.respond_to_request(p_request_id uuid,p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_status not in ('Received','Confirmed','Can''t accommodate') then raise exception 'Invalid status'; end if;
  if not exists(select 1 from public.accessibility_requests r join public.tickets t on t.id = r.ticket_id join public.events e on e.id = t.event_id where r.id = p_request_id and e.organizer_id = auth.uid()) then raise exception 'Not authorized' using errcode = '42501'; end if;
  update public.accessibility_requests set status = p_status, updated_at = now(), updated_by = auth.uid() where id = p_request_id;
end $$;
revoke all on function public.respond_to_request(uuid,text) from public, anon;
grant execute on function public.respond_to_request(uuid,text) to authenticated;
