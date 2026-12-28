alter table public.events add column image_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('event-covers', 'event-covers', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "organizers upload own event covers" on storage.objects
for insert to authenticated with check (
  bucket_id = 'event-covers' and exists (
    select 1 from public.events e
    where e.id::text = (storage.foldername(name))[1]
      and e.organizer_id = (select auth.uid())
  )
);
