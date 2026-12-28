alter table public.events add column if not exists map_image_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('venue-maps', 'venue-maps', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "organizers upload own venue maps" on storage.objects
for insert to authenticated with check (
  bucket_id = 'venue-maps' and exists (
    select 1 from public.events e
    where e.id::text = (storage.foldername(name))[1]
      and e.organizer_id = (select auth.uid())
  )
);

create policy "organizers list own venue maps" on storage.objects
for select to authenticated using (
  bucket_id = 'venue-maps' and exists (
    select 1 from public.events e
    where e.id::text = (storage.foldername(name))[1]
      and e.organizer_id = (select auth.uid())
  )
);

create policy "organizers remove own venue maps" on storage.objects
for delete to authenticated using (
  bucket_id = 'venue-maps' and exists (
    select 1 from public.events e
    where e.id::text = (storage.foldername(name))[1]
      and e.organizer_id = (select auth.uid())
  )
);
