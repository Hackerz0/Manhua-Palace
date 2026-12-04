-- Panel Atlas database. Paste all of this into Supabase: SQL Editor, New query, Run.
-- Safe to run once. Every table is locked by Row Level Security (RLS) until a policy allows access.

-- 1. Profiles (one per login)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles are public" on public.profiles for select using (true);
create policy "edit own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username) values (new.id, split_part(new.email, '@', 1));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Titles (only approved ones are public)
create table public.titles (
  id text primary key,
  name text not null,
  type text not null default 'Manhua',
  status text not null default 'Ongoing',
  author text,
  artist text,
  released text,
  language text default 'English',
  genres text[] not null default '{}',
  summary text,
  license text,
  source text,
  cover text,
  added date not null default current_date,
  updated date not null default current_date,
  rating numeric not null default 0,
  reviews int not null default 0,
  views int not null default 0,
  approved boolean not null default false,
  uploaded_by uuid references auth.users(id)
);
alter table public.titles enable row level security;
create policy "approved titles are public" on public.titles for select using (approved = true);
create policy "logged in users can submit" on public.titles for insert to authenticated
  with check (approved = false and uploaded_by = auth.uid());
create policy "see own submissions" on public.titles for select to authenticated using (uploaded_by = auth.uid());

-- 3. Chapters (pages is a list of image paths)
create table public.chapters (
  id bigint generated always as identity primary key,
  title_id text not null references public.titles(id) on delete cascade,
  number int not null,
  title text not null,
  pages text[] not null default '{}',
  unique (title_id, number)
);
alter table public.chapters enable row level security;
create policy "chapters of approved titles are public" on public.chapters for select
  using (exists (select 1 from public.titles t where t.id = title_id and t.approved = true));

-- 4. Library and reading progress (each user sees only their own)
create table public.library (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title_id text not null references public.titles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, title_id)
);
alter table public.library enable row level security;
create policy "own library" on public.library for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title_id text not null references public.titles(id) on delete cascade,
  chapter int not null,
  scroll int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, title_id, chapter)
);
alter table public.progress enable row level security;
create policy "own progress" on public.progress for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 5. Reviews (public to read, one per user per title)
create table public.reviews (
  id bigint generated always as identity primary key,
  title_id text not null references public.titles(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  body text check (char_length(body) <= 1000),
  created_at timestamptz not null default now(),
  unique (title_id, user_id)
);
alter table public.reviews enable row level security;
create policy "reviews are public" on public.reviews for select using (true);
create policy "write own review" on public.reviews for insert to authenticated with check (user_id = auth.uid());
create policy "edit own review" on public.reviews for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "delete own review" on public.reviews for delete to authenticated using (user_id = auth.uid());

-- 6. Reports and contact messages (anyone can send, nobody can read from the site)
create table public.reports (
  id bigint generated always as identity primary key,
  user_id uuid default auth.uid(),
  title_id text,
  chapter int,
  reason text not null check (char_length(reason) <= 100),
  note text check (char_length(note) <= 300),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
create policy "anyone can report" on public.reports for insert to anon, authenticated with check (true);

create table public.messages (
  id bigint generated always as identity primary key,
  name text check (char_length(name) <= 100),
  email text check (char_length(email) <= 200),
  body text not null check (char_length(body) <= 2000),
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
create policy "anyone can send a message" on public.messages for insert to anon, authenticated with check (true);

-- 7. Which tables the website may touch
grant select on public.profiles, public.titles, public.chapters, public.reviews to anon, authenticated;
grant update on public.profiles to authenticated;
grant insert on public.titles to authenticated;
grant select, insert, update, delete on public.library, public.progress to authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant insert on public.reports, public.messages to anon, authenticated;

-- 8. The Blue Will sample (approved, so it shows on the site)
insert into public.titles (id, name, type, status, author, artist, released, genres, summary, license, cover, added, updated, views, approved)
values ('blue-will', 'Blue Will: The Endless Path', 'Manhua', 'Ongoing', 'Unknown', 'Unknown', '2026', array['Action','Fantasy'],
 'Transported from Blue Star, Alex awakens the power of Blue Will, allowing him to claim the power of every foe he defeats. Follow his journey through a mystery filled world of danger, secrets, and endless growth.',
 'Sample content (testing only)', 'titles/blue-will/cover.webp', '2026-12-01', '2026-12-04', 1, true);
insert into public.chapters (title_id, number, title, pages) values
 ('blue-will', 1, 'Chapter 1: A New World', array['titles/blue-will/ch-1/01.webp']),
 ('blue-will', 2, 'Chapter 2: The First Hunt', array['titles/blue-will/ch-2/01.webp']),
 ('blue-will', 3, 'Chapter 3: The Hidden Truth', array['titles/blue-will/ch-3/01.webp']);
