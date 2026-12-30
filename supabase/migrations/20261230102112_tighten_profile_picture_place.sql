alter table public.profiles drop constraint profiles_check;
alter table public.profiles add constraint profiles_picture_check check (picture ~ ('^' || id::text || '/[0-9a-f-]{36}$'));
