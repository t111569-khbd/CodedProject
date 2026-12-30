alter policy "Anyone can read documents" on public.documents to authenticated;
alter policy "Anyone can read documents" on public.documents rename to "Signed-in users can read documents";
alter policy "Anyone can read topics" on public.topics to authenticated;
alter policy "Anyone can read topics" on public.topics rename to "Signed-in users can read topics";
alter policy "Anyone can read job titles" on public.job_titles to authenticated;
alter policy "Anyone can read job titles" on public.job_titles rename to "Signed-in users can read job titles";
revoke all on public.documents, public.topics, public.job_titles from anon;
