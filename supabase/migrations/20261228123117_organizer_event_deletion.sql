create policy "organizer deletes own event" on public.events
for delete to authenticated
using (organizer_id = (select auth.uid()));

create policy "organizer deletes changes for unsold event" on public.schedule_changes
for delete to authenticated
using (exists (
  select 1 from public.events e
  where e.id = event_id
    and e.organizer_id = (select auth.uid())
    and not exists (select 1 from public.orders o where o.event_id = e.id)
));

grant delete on public.schedule_changes to authenticated;

create function public.delete_organizer_event(p_event_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Masuk untuk menghapus acara.' using errcode = '42501';
  end if;

  perform 1 from public.events
  where id = p_event_id and organizer_id = (select auth.uid())
  for update;
  if not found then
    raise exception 'Acara tidak ditemukan atau bukan milik Anda.' using errcode = '42501';
  end if;

  if exists (select 1 from public.orders where event_id = p_event_id)
    or exists (select 1 from public.tickets where event_id = p_event_id) then
    raise exception 'Acara dengan pesanan atau tiket tidak dapat dihapus.';
  end if;

  delete from public.schedule_changes where event_id = p_event_id;
  delete from public.sessions where event_id = p_event_id;
  delete from public.areas where event_id = p_event_id;
  delete from public.events where id = p_event_id and organizer_id = (select auth.uid());
end;
$$;

revoke all on function public.delete_organizer_event(uuid) from public;
grant execute on function public.delete_organizer_event(uuid) to authenticated;

create policy "organizers list own event cover files" on storage.objects
for select to authenticated
using (bucket_id = 'event-covers' and owner_id = (select auth.uid())::text);

create policy "organizers remove own event cover files" on storage.objects
for delete to authenticated
using (bucket_id = 'event-covers' and owner_id = (select auth.uid())::text);

alter policy "organizers list own venue maps" on storage.objects
using (
  bucket_id = 'venue-maps' and (
    owner_id = (select auth.uid())::text or exists (
      select 1 from public.events e
      where e.id::text = (storage.foldername(storage.objects.name))[1]
        and e.organizer_id = (select auth.uid())
    )
  )
);

alter policy "organizers remove own venue maps" on storage.objects
using (
  bucket_id = 'venue-maps' and (
    owner_id = (select auth.uid())::text or exists (
      select 1 from public.events e
      where e.id::text = (storage.foldername(storage.objects.name))[1]
        and e.organizer_id = (select auth.uid())
    )
  )
);
