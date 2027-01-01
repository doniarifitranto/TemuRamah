-- A confirmed payment is the only point at which a buyer should be notified.
-- The existing checkout RPC changes an order from Pending to Paid once, after
-- Midtrans signs its webhook. pg_net sends this request after commit, so the
-- tickets created later in that same transaction are already visible.
create function public.queue_payment_push()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  project_url text;
  webhook_secret text;
begin
  select decrypted_secret into project_url from vault.decrypted_secrets where name = 'temuramah_project_url' limit 1;
  select decrypted_secret into webhook_secret from vault.decrypted_secrets where name = 'temuramah_push_webhook_secret' limit 1;
  if project_url is null or webhook_secret is null then return new; end if;
  perform net.http_post(
    url := trim(trailing '/' from project_url) || '/functions/v1/send-schedule-push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-temuramah-webhook-secret', webhook_secret),
    body := jsonb_build_object('orderId', new.id)
  );
  return new;
exception when others then
  raise warning 'Payment push could not be queued for order %', new.id;
  return new;
end $$;

create trigger paid_order_push after update of status on public.orders
for each row when (old.status is distinct from new.status and new.status = 'Paid')
execute function public.queue_payment_push();

revoke all on function public.queue_payment_push() from public, anon, authenticated;
