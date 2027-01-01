-- Organizers define facilities once per event, then assign them to map areas.
alter table public.events
  add column facility_catalog jsonb not null default '[]'::jsonb
  check (jsonb_typeof(facility_catalog) = 'array');

-- Keep existing area labels and published accessibility claims available to edit.
-- Legacy labels serve as stable identifiers until an organizer removes them.
update public.events e
set facility_catalog = coalesce((
  select jsonb_agg(jsonb_build_object(
    'id', names.name,
    'name', names.name,
    'category', case when e.accessibility -> access.key ->> 'available' = 'true' then 'accessible' else 'existing' end,
    'accessibilityKey', case when e.accessibility -> access.key ->> 'available' = 'true' then access.key else null end,
    'note', coalesce(e.accessibility -> access.key ->> 'note', '')
  ) order by names.name)
  from (
    select distinct name from (
      select unnest(a.facilities) as name
      from public.areas a where a.event_id = e.id
      union all
      select feature.label as name
      from (values
        ('wheelchair', 'Akses kursi roda'),
        ('interpreter', 'Juru bahasa isyarat'),
        ('captioning', 'Teks / takarir'),
        ('quiet', 'Area tenang'),
        ('restroom', 'Toilet aksesibel'),
        ('visual', 'Pengumuman visual')
      ) as feature(key, label)
      where e.accessibility -> feature.key ->> 'available' = 'true'
    ) collected
  ) names
  left join lateral (
    select feature.key
    from (values
      ('wheelchair', 'Akses tanpa tangga'),
      ('wheelchair', 'Akses kursi roda'),
      ('interpreter', 'Titik juru bahasa'),
      ('interpreter', 'Juru bahasa isyarat'),
      ('captioning', 'Teks / takarir'),
      ('quiet', 'Area tenang'),
      ('restroom', 'Toilet aksesibel'),
      ('visual', 'Pengumuman visual')
    ) as feature(key, label)
    where feature.label = names.name
    limit 1
  ) access on true
), '[]'::jsonb);
