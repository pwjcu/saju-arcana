-- Automatically provision public 'tarot-cards' Storage bucket and safe read policy
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tarot-cards', 'tarot-cards', true, 10485760, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read tarot card artwork" on storage.objects;
create policy "Public read tarot card artwork"
  on storage.objects for select
  using (bucket_id = 'tarot-cards');
