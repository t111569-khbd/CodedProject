grant select on public.documents, public.topics, public.job_titles to anon, authenticated;

create policy "Anyone can read documents" on public.documents for select to anon, authenticated using (true);
create policy "Anyone can read topics" on public.topics for select to anon, authenticated using (true);
create policy "Anyone can read job titles" on public.job_titles for select to anon, authenticated using (true);
