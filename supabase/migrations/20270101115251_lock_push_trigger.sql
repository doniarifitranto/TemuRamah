-- Trigger functions do not need to be callable over the public API.
revoke all on function public.queue_schedule_push() from public, anon, authenticated;
