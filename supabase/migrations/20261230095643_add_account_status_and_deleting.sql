-- active: normal. frozen: reads only. suspended: cannot sign in or read.
alter table public.profiles add column status text not null default 'active' check (status in ('active', 'frozen', 'suspended'));

create or replace function private.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin' and status = 'active');
$$;

-- Also closes the site at once to a suspended or deleted account whose sign-in has not run out yet.
create function private.can_read() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and status <> 'suspended');
$$;
revoke all on function private.can_read() from public, anon;
grant execute on function private.can_read() to authenticated;
alter policy "Signed-in users can read documents" on public.documents using ((select private.can_read()));
alter policy "Signed-in users can read topics" on public.topics using ((select private.can_read()));
alter policy "Signed-in users can read job titles" on public.job_titles using ((select private.can_read()));

alter policy "Users edit their own profile" on public.profiles
  using ((select auth.uid()) = id and status = 'active') with check ((select auth.uid()) = id and status = 'active');

create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.profiles where id = (select auth.uid()) and status = 'active') then
    raise exception 'not_active' using errcode = '42501';
  end if;
  delete from auth.users where id = (select auth.uid());
end $$;

-- There is always at least one active admin.
create or replace function private.keep_one_admin() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'admin' and old.status = 'active' and (tg_op = 'DELETE' or new.role <> 'admin' or new.status <> 'active') then
    perform pg_advisory_xact_lock(hashtext('keep_one_admin'));
    if not exists (select 1 from public.profiles where role = 'admin' and status = 'active' and id <> old.id) then
      raise exception 'last_admin';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
drop trigger keep_one_admin on public.profiles;
create trigger keep_one_admin before update of role, status or delete on public.profiles for each row execute function private.keep_one_admin();

drop function public.list_users();
create function public.list_users() returns table (id uuid, name text, department_id text, role text, status text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  return query select p.id, p.name, p.department_id, p.role, p.status from public.profiles p order by p.name, p.id;
end $$;
revoke all on function public.list_users() from public, anon, authenticated;
grant execute on function public.list_users() to authenticated;

create function public.set_user_status(user_id uuid, new_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if user_id = (select auth.uid()) then raise exception 'own_account'; end if;
  update public.profiles set status = new_status where id = user_id;
  if not found then raise exception 'no_user'; end if;
  -- Supabase refuses to sign in or renew an account until this date.
  update auth.users set banned_until = case when new_status = 'suspended' then timestamptz '2999-01-01' end where id = user_id;
end $$;
revoke all on function public.set_user_status(uuid, text) from public, anon, authenticated;
grant execute on function public.set_user_status(uuid, text) to authenticated;

create function public.delete_user(user_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if user_id = (select auth.uid()) then raise exception 'own_account'; end if;
  delete from auth.users where id = user_id;
  if not found then raise exception 'no_user'; end if;
end $$;
revoke all on function public.delete_user(uuid) from public, anon, authenticated;
grant execute on function public.delete_user(uuid) to authenticated;

grant delete on public.documents to authenticated;
create policy "Admins delete documents" on public.documents for delete to authenticated using ((select private.is_admin()));
-- Other documents stop pointing to a deleted one.
create function private.unlink_document() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.documents set related_ids = array_remove(related_ids, old.id) where old.id = any (related_ids);
  return null;
end $$;
revoke all on function private.unlink_document() from public, anon, authenticated;
create trigger unlink_document after delete on public.documents for each row execute function private.unlink_document();
