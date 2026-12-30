create table public.departments (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name_ar text not null check (btrim(name_ar) <> ''),
  name_en text not null check (btrim(name_en) <> '')
);
alter table public.departments enable row level security;
revoke all on public.departments from anon, authenticated;
grant select on public.departments to anon, authenticated;
create policy "Anyone can read departments" on public.departments for select to anon, authenticated using (true);

insert into public.departments (id, name_ar, name_en) values
  ('human-resources', 'إدارة الموارد البشرية', 'Human Resources'),
  ('legal-affairs', 'إدارة الشؤون القانونية', 'Legal Affairs'),
  ('finance', 'إدارة الشؤون المالية', 'Finance'),
  ('information-technology', 'إدارة تقنية المعلومات', 'Information Technology'),
  ('training', 'إدارة التدريب والتطوير', 'Training and Development'),
  ('planning', 'إدارة التخطيط', 'Planning'),
  ('public-services', 'إدارة خدمة المراجعين', 'Public Services'),
  ('records', 'إدارة السجلات والأرشيف', 'Records and Archives');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 100),
  department_id text not null references public.departments (id),
  phone text not null check (phone ~ '^[0-9]{8}$'),
  created_at timestamptz not null default now()
);
create index profiles_department_id_idx on public.profiles (department_id);
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name, department_id, phone) on public.profiles to authenticated;
create policy "Users read their own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users edit their own profile" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- The profile is made together with the account, so neither exists without the other.
create function public.create_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name, department_id, phone)
  values (new.id, btrim(new.raw_user_meta_data ->> 'name'), new.raw_user_meta_data ->> 'department_id', new.raw_user_meta_data ->> 'phone');
  return new;
end $$;
revoke all on function public.create_profile() from public, anon, authenticated;
create trigger create_profile after insert on auth.users for each row execute function public.create_profile();

-- Deletes only the account of the person who calls it. The profile goes with it.
create function public.delete_my_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke all on function public.delete_my_account() from public, anon, authenticated;
grant execute on function public.delete_my_account() to authenticated;
