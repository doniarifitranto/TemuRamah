-- In-app history is independent of device permission and push delivery.
create table public.app_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('schedule-change', 'payment-started', 'payment-success')),
  reference_id uuid not null,
  event_id uuid references public.events(id) on delete set null,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique (user_id, kind, reference_id)
);
create index app_notifications_user_created_idx on public.app_notifications(user_id, created_at desc);
alter table public.app_notifications enable row level security;
revoke all on public.app_notifications from public, anon, authenticated;
grant select, update (read_at) on public.app_notifications to authenticated;
grant select, insert, update, delete on public.app_notifications to service_role;
create policy "Read own notifications" on public.app_notifications for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Mark own notifications read" on public.app_notifications for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.save_schedule_notification()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.app_notifications(user_id, kind, reference_id, event_id, title, body, created_at)
  select recipients.user_id, 'schedule-change', new.id, new.event_id,
    'Pembaruan ' || event.name, new.message, new.created_at
  from public.events event
  cross join lateral (
    select vp.user_id from public.visitor_preferences vp
      where vp.wishlist @> array[new.event_id]
    union
    select t.user_id from public.tickets t
      where t.event_id = new.event_id and t.status in ('Valid', 'Used')
  ) recipients
  where event.id = new.event_id
  on conflict (user_id, kind, reference_id) do nothing;
  return new;
exception when others then
  raise warning 'Schedule notification could not be saved for change %', new.id;
  return new;
end $$;
create trigger schedule_change_inbox after insert on public.schedule_changes
  for each row execute function public.save_schedule_notification();
revoke all on function public.save_schedule_notification() from public, anon, authenticated;

create function public.save_paid_order_notification()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.app_notifications(user_id, kind, reference_id, event_id, title, body, created_at)
  select new.user_id, 'payment-success', new.id, new.event_id,
    'Pembayaran berhasil',
    'Pembayaran ' || new.quantity || ' tiket untuk ' || event.name || ' telah dikonfirmasi.', now()
  from public.events event where event.id = new.event_id
  on conflict (user_id, kind, reference_id) do nothing;
  return new;
exception when others then
  raise warning 'Payment notification could not be saved for order %', new.id;
  return new;
end $$;
create trigger paid_order_inbox after update of status on public.orders
  for each row when (old.status is distinct from new.status and new.status = 'Paid')
  execute function public.save_paid_order_notification();
revoke all on function public.save_paid_order_notification() from public, anon, authenticated;

create or replace function public.queue_payment_ready_push(p_order_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  project_url text;
  job public.push_dispatch_jobs;
begin
  if auth.role() <> 'service_role' then raise exception 'Server only' using errcode = '42501'; end if;
  insert into public.app_notifications(user_id, kind, reference_id, event_id, title, body)
  select orders.user_id, 'payment-started', orders.id, orders.event_id,
    'Pembayaran siap', 'Lanjutkan pembayaran tiket untuk ' || events.name || '.'
  from public.orders orders join public.events events on events.id = orders.event_id
  where orders.id = p_order_id and orders.status = 'Pending'
  on conflict (user_id, kind, reference_id) do nothing;
  if not found and not exists (select 1 from public.orders where id = p_order_id and status = 'Pending') then return; end if;
  select decrypted_secret into project_url from vault.decrypted_secrets
    where name = 'temuramah_project_url' limit 1;
  if project_url is null then return; end if;
  insert into public.push_dispatch_jobs(kind, reference_id)
  values ('payment-started', p_order_id)
  on conflict (kind, reference_id) do nothing returning * into job;
  if not found then return; end if;
  perform net.http_post(
    url := trim(trailing '/' from project_url) || '/functions/v1/send-schedule-push',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('jobId', job.id, 'claimToken', job.claim_token)
  );
end $$;
revoke all on function public.queue_payment_ready_push(uuid) from public, anon, authenticated;
grant execute on function public.queue_payment_ready_push(uuid) to service_role;
