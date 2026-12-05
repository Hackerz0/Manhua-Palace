-- Panel Atlas: count views so Creator XP can be earned. Run once in the SQL Editor.
create function public.add_view(t text) returns void
language sql security definer set search_path = public as $$
  update public.titles set views = views + 1 where id = t and approved = true;
$$;
grant execute on function public.add_view(text) to anon, authenticated;
