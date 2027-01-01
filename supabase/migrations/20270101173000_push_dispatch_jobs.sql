-- Queue an unguessable, single-use dispatch capability for each notification.
-- This lets pg_net call the Edge Function without a long-lived webhook secret.
create table public.push_dispatch_jobs (
  id uuid primary key default gen_random_uuid(),
  claim_token uuid not null default gen_random_uuid(),
  kind text not null check (kind in ('schedule-change', 'payment-success')),
  reference_id uuid not null,
  queued_at timestamptz not null default now(),
  claimed_at timestamptz,
  accepted_at timestamptz,
  unique (kind, reference_id)
);
alter table public.push_dispatch_jobs enable row level security;
revoke all on public.push_dispatch_jobs from public, anon, authenticated;
grant select, insert, update on public.push_dispatch_jobs to service_role;

create function public.claim_push_dispatch_job(p_job_id uuid, p_claim_token uuid)
returns table(kind text, reference_id uuid)
language plpgsql security definer set search_path = '' as $$
begin
  if auth.role() <> 'service_role' then raise exception 'Server only' using errcode = '42501'; end if;
  return query
    update public.push_dispatch_jobs j
    set claimed_at = now()
    where j.id = p_job_id and j.claim_token = p_claim_token and j.claimed_at is null
    returning j.kind, j.reference_id;
end $$;
revoke all on function public.claim_push_dispatch_job(uuid, uuid) from public, anon, authenticated;
grant execute on function public.claim_push_dispatch_job(uuid, uuid) to service_role;

create function public.accept_push_dispatch_job(p_job_id uuid, p_claim_token uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.role() <> 'service_role' then raise exception 'Server only' using errcode = '42501'; end if;
  update public.push_dispatch_jobs
  set accepted_at = now()
  where id = p_job_id and claim_token = p_claim_token and claimed_at is not null;
end $$;
revoke all on function public.accept_push_dispatch_job(uuid, uuid) from public, anon, authenticated;
grant execute on function public.accept_push_dispatch_job(uuid, uuid) to service_role;

create or replace function public.queue_schedule_push()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  project_url text;
  job public.push_dispatch_jobs;
begin
  select decrypted_secret into project_url from vault.decrypted_secrets where name = 'temuramah_project_url' limit 1;
  if project_url is null then return new; end if;
  insert into public.push_dispatch_jobs(kind, reference_id)
  values ('schedule-change', new.id) returning * into job;
  perform net.http_post(
    url := trim(trailing '/' from project_url) || '/functions/v1/send-schedule-push',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('jobId', job.id, 'claimToken', job.claim_token)
  );
  return new;
exception when others then
  raise warning 'Schedule push could not be queued for change %', new.id;
  return new;
end $$;

create or replace function public.queue_payment_push()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  project_url text;
  job public.push_dispatch_jobs;
begin
  select decrypted_secret into project_url from vault.decrypted_secrets where name = 'temuramah_project_url' limit 1;
  if project_url is null then return new; end if;
  insert into public.push_dispatch_jobs(kind, reference_id)
  values ('payment-success', new.id) returning * into job;
  perform net.http_post(
    url := trim(trailing '/' from project_url) || '/functions/v1/send-schedule-push',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('jobId', job.id, 'claimToken', job.claim_token)
  );
  return new;
exception when others then
  raise warning 'Payment push could not be queued for order %', new.id;
  return new;
end $$;
