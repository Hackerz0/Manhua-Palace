-- Panel Atlas: save reading progress, history, chapters read and folders to the account.
-- Paste all of this into Supabase: SQL Editor, New query, Run. Run it once.

create table public.user_data (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.user_data enable row level security;
create policy "own data" on public.user_data for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.user_data to authenticated;
