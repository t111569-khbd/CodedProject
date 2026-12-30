grant insert, delete, update (name_ar, name_en, keywords) on public.topics to authenticated;
grant insert, delete, update (name_ar, name_en) on public.job_titles, public.departments to authenticated;

create policy "Admins add topics" on public.topics for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit topics" on public.topics for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete topics" on public.topics for delete to authenticated using ((select private.is_admin()));

create policy "Admins add job titles" on public.job_titles for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit job titles" on public.job_titles for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
-- Documents keep job titles in a list that has no foreign key, so a used job title is protected here.
create policy "Admins delete unused job titles" on public.job_titles for delete to authenticated
  using ((select private.is_admin()) and not exists (select 1 from public.documents d where job_titles.id = any (d.job_ids)));

create policy "Admins add departments" on public.departments for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit departments" on public.departments for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete departments" on public.departments for delete to authenticated using ((select private.is_admin()));
