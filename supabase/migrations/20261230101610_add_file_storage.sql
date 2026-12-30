create function private.is_active() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and status = 'active');
$$;
create function private.account_gone(folder text) returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from auth.users where id::text = folder);
$$;
revoke all on function private.is_active(), private.account_gone(text) from public, anon;
grant execute on function private.is_active(), private.account_gone(text) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
select id, id, false, 10485760, array[
  'application/pdf', 'text/plain', 'text/csv', 'image/jpeg', 'image/png', 'image/webp',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation']
from unnest(array['document-files', 'user-files']) id;

create table public.document_files (
  id bigint generated always as identity primary key,
  document_id bigint not null references public.documents(id) on delete cascade,
  path text not null unique check (split_part(path, '/', 1) = document_id::text),
  name text not null check (char_length(name) between 1 and 200),
  size integer not null check (size between 1 and 10485760),
  created_at timestamptz not null default now()
);
create index on public.document_files (document_id);
create table public.user_files (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  path text not null unique check (split_part(path, '/', 1) = user_id::text),
  name text not null check (char_length(name) between 1 and 200),
  size integer not null check (size between 1 and 10485760),
  created_at timestamptz not null default now()
);
create index on public.user_files (user_id);

alter table public.document_files enable row level security;
alter table public.user_files enable row level security;
revoke all on public.document_files, public.user_files from anon, authenticated;
grant select, delete on public.document_files, public.user_files to authenticated;
grant insert (document_id, path, name, size) on public.document_files to authenticated;
grant insert (path, name, size) on public.user_files to authenticated;

create policy "Signed-in users see document files" on public.document_files for select to authenticated using ((select private.can_read()));
create policy "Admins add document files" on public.document_files for insert to authenticated with check ((select private.is_admin()));
create policy "Admins delete document files" on public.document_files for delete to authenticated using ((select private.is_admin()));
create policy "Users see their own files" on public.user_files for select to authenticated using (user_id = (select auth.uid()) and (select private.can_read()));
create policy "Users add their own files" on public.user_files for insert to authenticated with check (user_id = (select auth.uid()) and (select private.is_active()));
create policy "Users delete their own files" on public.user_files for delete to authenticated using (user_id = (select auth.uid()) and (select private.is_active()));

create policy "Signed-in users open document files" on storage.objects for select to authenticated
  using (bucket_id = 'document-files' and (select private.can_read()));
create policy "Admins upload document files" on storage.objects for insert to authenticated
  with check (bucket_id = 'document-files' and (select private.is_admin()));
create policy "Admins remove document files" on storage.objects for delete to authenticated
  using (bucket_id = 'document-files' and (select private.is_admin()));
create policy "Users open their own files" on storage.objects for select to authenticated
  using (bucket_id = 'user-files' and (storage.foldername(name))[1] = (select auth.uid())::text and (select private.can_read()));
create policy "Users upload their own files" on storage.objects for insert to authenticated
  with check (bucket_id = 'user-files' and (storage.foldername(name))[1] = (select auth.uid())::text and (select private.is_active()));
create policy "Users remove their own files" on storage.objects for delete to authenticated
  using (bucket_id = 'user-files' and (storage.foldername(name))[1] = (select auth.uid())::text and (select private.is_active()));

-- Files of a deleted account are cleared by the admin, or by the person who deleted it. They can be removed but not opened.
create policy "Find files of deleted accounts" on storage.objects for select to authenticated
  using (bucket_id = 'user-files' and storage.allow_any_operation(array['object.list', 'object.list_v2', 'object.delete', 'object.delete_many'])
    and ((select private.is_admin()) or (storage.foldername(name))[1] = (select auth.uid())::text) and private.account_gone((storage.foldername(name))[1]));
create policy "Remove files of deleted accounts" on storage.objects for delete to authenticated
  using (bucket_id = 'user-files' and ((select private.is_admin()) or (storage.foldername(name))[1] = (select auth.uid())::text)
    and private.account_gone((storage.foldername(name))[1]));
