-- Opt-in device tokens are private. The mobile client can only change its own
-- token through the two authenticated functions below.
create table public.push_tokens (
  token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null check (platform in ('android', 'ios')),
  updated_at timestamptz not null default now()
);
create index push_tokens_user_id_idx on public.push_tokens(user_id);
alter table public.push_tokens enable row level security;
revoke all on public.push_tokens from anon, authenticated;
grant select, delete on public.push_tokens to service_role;

create function public.register_push_token(p_token text, p_platform text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in required' using errcode = '42501'; end if;
  if p_token is null or length(p_token) > 200 or p_token !~ '^Expo(nent)?PushToken\[[A-Za-z0-9_-]+\]$' then
    raise exception 'Invalid Expo push token';
  end if;
  if p_platform not in ('android', 'ios') then raise exception 'Invalid platform'; end if;
  -- One app installation can change accounts. Reassign its token on the next
  -- opt-in so the previous account cannot keep sending to this device.
  delete from public.push_tokens where token = p_token;
  insert into public.push_tokens(token, user_id, platform) values (p_token, auth.uid(), p_platform);
end $$;
revoke all on function public.register_push_token(text, text) from public, anon;
grant execute on function public.register_push_token(text, text) to authenticated;

create function public.unregister_push_token(p_token text)
returns void language sql security definer set search_path = '' as $$
  delete from public.push_tokens where token = p_token and user_id = auth.uid()
$$;
revoke all on function public.unregister_push_token(text) from public, anon;
grant execute on function public.unregister_push_token(text) to authenticated;

create function public.push_tokens_for_event(p_event_id uuid)
returns table(token text) language sql security definer stable set search_path = '' as $$
  select pt.token from public.push_tokens pt
  where exists (
    select 1 from public.visitor_preferences vp
    where vp.user_id = pt.user_id and vp.wishlist @> array[p_event_id]
  ) or exists (
    select 1 from public.tickets t
    where t.user_id = pt.user_id and t.event_id = p_event_id and t.status in ('Valid', 'Used')
  )
$$;
revoke all on function public.push_tokens_for_event(uuid) from public, anon, authenticated;
grant execute on function public.push_tokens_for_event(uuid) to service_role;

-- The trigger only queues an HTTP request. Missing Vault configuration does
-- not prevent an organizer from saving a schedule change.
create extension if not exists pg_net with schema extensions;
create function public.queue_schedule_push()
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
    body := jsonb_build_object('changeId', new.id)
  );
  return new;
exception when others then
  raise warning 'Schedule push could not be queued for change %', new.id;
  return new;
end $$;
create trigger schedule_change_push after insert on public.schedule_changes
for each row execute function public.queue_schedule_push();
