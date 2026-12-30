insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-pictures', 'profile-pictures', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

-- Empty means the default picture. Otherwise the place of the file in the bucket: user id / random name.
alter table public.profiles add column picture text check (split_part(picture, '/', 1) = id::text and char_length(picture) <= 100);
grant update (picture) on public.profiles to authenticated;

drop function public.list_users();
create function public.list_users() returns table (id uuid, name text, department_id text, role text, status text, picture text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  return query select p.id, p.name, p.department_id, p.role, p.status, p.picture from public.profiles p order by p.name, p.id;
end $$;
revoke all on function public.list_users() from public, anon, authenticated;
grant execute on function public.list_users() to authenticated;

create policy "Users and admins see profile pictures" on storage.objects for select to authenticated
  using (bucket_id = 'profile-pictures' and ((select private.is_admin()) or ((storage.foldername(name))[1] = (select auth.uid())::text and (select private.can_read()))));
create policy "Users upload their own picture" on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-pictures' and (storage.foldername(name))[1] = (select auth.uid())::text and (select private.is_active()));
create policy "Users remove their own picture" on storage.objects for delete to authenticated
  using (bucket_id = 'profile-pictures' and (storage.foldername(name))[1] = (select auth.uid())::text and (select private.is_active()));

alter policy "Find files of deleted accounts" on storage.objects
  using (bucket_id in ('user-files', 'profile-pictures') and storage.allow_any_operation(array['object.list', 'object.list_v2', 'object.delete', 'object.delete_many'])
    and ((select private.is_admin()) or (storage.foldername(name))[1] = (select auth.uid())::text) and private.account_gone((storage.foldername(name))[1]));
alter policy "Remove files of deleted accounts" on storage.objects
  using (bucket_id in ('user-files', 'profile-pictures') and ((select private.is_admin()) or (storage.foldername(name))[1] = (select auth.uid())::text)
    and private.account_gone((storage.foldername(name))[1]));
