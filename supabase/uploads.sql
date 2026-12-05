-- Panel Atlas: let signed-in creators add chapters to their own series. Run once in the SQL Editor.
create policy "add chapters to own series" on public.chapters for insert to authenticated
  with check (exists (select 1 from public.titles t where t.id = title_id and t.uploaded_by = auth.uid()));
create policy "see chapters of own series" on public.chapters for select to authenticated
  using (exists (select 1 from public.titles t where t.id = title_id and t.uploaded_by = auth.uid()));
grant insert on public.chapters to authenticated;
