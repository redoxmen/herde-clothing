-- Herde Clothing: private photo bucket for return requests.
-- The server uploads and reads photos with the service role key.
-- Admins can read photos through signed URLs.

insert into storage.buckets (id, name, public)
values ('returns', 'returns', false)
on conflict (id) do update set public = false;

drop policy if exists "returns bucket: admin read" on storage.objects;
create policy "returns bucket: admin read"
on storage.objects for select to authenticated
using (bucket_id = 'returns' and public.is_admin());
