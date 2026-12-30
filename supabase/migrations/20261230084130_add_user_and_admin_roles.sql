alter table public.profiles add column role text not null default 'user' check (role in ('user', 'admin'));

-- Not reachable through the API, only used by the rules below.
create schema private;
grant usage on schema private to authenticated;
create function private.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- Admins add and edit documents. Nobody deletes them through the site.
revoke truncate, references, trigger on public.documents, public.topics, public.job_titles from authenticated;
grant insert, update on public.documents to authenticated;
create policy "Admins add documents" on public.documents for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit documents" on public.documents for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- There is always at least one admin, whether a role changes or an account is deleted.
create function private.keep_one_admin() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'admin' and (tg_op = 'DELETE' or new.role <> 'admin') then
    perform pg_advisory_xact_lock(hashtext('keep_one_admin'));
    if not exists (select 1 from public.profiles where role = 'admin' and id <> old.id) then
      raise exception 'last_admin';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
revoke all on function private.keep_one_admin() from public, anon, authenticated;
create trigger keep_one_admin before update of role or delete on public.profiles for each row execute function private.keep_one_admin();

-- Admins see names, departments and roles. Emails and phone numbers stay hidden.
create function public.list_users() returns table (id uuid, name text, department_id text, role text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  return query select p.id, p.name, p.department_id, p.role from public.profiles p order by p.name, p.id;
end $$;
revoke all on function public.list_users() from public, anon, authenticated;
grant execute on function public.list_users() to authenticated;

create function public.set_user_role(user_id uuid, new_role text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  update public.profiles set role = new_role where id = user_id;
  if not found then raise exception 'no_user'; end if;
end $$;
revoke all on function public.set_user_role(uuid, text) from public, anon, authenticated;
grant execute on function public.set_user_role(uuid, text) to authenticated;
