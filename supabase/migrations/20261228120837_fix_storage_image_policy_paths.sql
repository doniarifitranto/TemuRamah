-- Qualify the object path: events also has a name column, so an unqualified
-- name inside the event lookup resolves to the event title instead.
alter policy "organizers upload own venue maps" on storage.objects
with check (
  bucket_id = 'venue-maps' and exists (
    select 1 from public.events e
    where e.id::text = (storage.foldername(storage.objects.name))[1]
      and e.organizer_id = (select auth.uid())
  )
);

alter policy "organizers list own venue maps" on storage.objects
using (
  bucket_id = 'venue-maps' and exists (
    select 1 from public.events e
    where e.id::text = (storage.foldername(storage.objects.name))[1]
      and e.organizer_id = (select auth.uid())
  )
);

alter policy "organizers remove own venue maps" on storage.objects
using (
  bucket_id = 'venue-maps' and exists (
    select 1 from public.events e
    where e.id::text = (storage.foldername(storage.objects.name))[1]
      and e.organizer_id = (select auth.uid())
  )
);

alter policy "organizers upload own event covers" on storage.objects
with check (
  bucket_id = 'event-covers' and exists (
    select 1 from public.events e
    where e.id::text = (storage.foldername(storage.objects.name))[1]
      and e.organizer_id = (select auth.uid())
  )
);
