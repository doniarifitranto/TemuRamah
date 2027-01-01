-- Notify the buyer only after Midtrans has returned a usable checkout link.
alter table public.push_dispatch_jobs drop constraint push_dispatch_jobs_kind_check;
alter table public.push_dispatch_jobs add constraint push_dispatch_jobs_kind_check
check (kind in ('schedule-change', 'payment-started', 'payment-success'));

create function public.queue_payment_ready_push(p_order_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  project_url text;
  job public.push_dispatch_jobs;
begin
  if auth.role() <> 'service_role' then raise exception 'Server only' using errcode = '42501'; end if;
  if not exists (select 1 from public.orders where id = p_order_id and status = 'Pending') then
    return;
  end if;
  select decrypted_secret into project_url from vault.decrypted_secrets
  where name = 'temuramah_project_url' limit 1;
  if project_url is null then return; end if;
  insert into public.push_dispatch_jobs(kind, reference_id)
  values ('payment-started', p_order_id)
  on conflict (kind, reference_id) do nothing
  returning * into job;
  if not found then return; end if;
  perform net.http_post(
    url := trim(trailing '/' from project_url) || '/functions/v1/send-schedule-push',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('jobId', job.id, 'claimToken', job.claim_token)
  );
end $$;
revoke all on function public.queue_payment_ready_push(uuid) from public, anon, authenticated;
grant execute on function public.queue_payment_ready_push(uuid) to service_role;
