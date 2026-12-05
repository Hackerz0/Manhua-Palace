-- Panel Atlas: likes, replies, edited time and usernames for reviews.
-- Paste all of this into Supabase: SQL Editor, New query, Run. Run it once.

-- 1. Reviews: edited time, usernames, and no deleting
alter table public.reviews add column updated_at timestamptz not null default now();
alter table public.reviews add constraint reviews_profile_fk foreign key (user_id) references public.profiles(id) on delete cascade;

create function public.touch_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;
create trigger reviews_touch before update on public.reviews
  for each row execute function public.touch_updated_at();

drop policy "delete own review" on public.reviews;
revoke delete on public.reviews from authenticated;

-- 2. Likes (one per person per review)
create table public.review_likes (
  review_id bigint not null references public.reviews(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (review_id, user_id)
);
alter table public.review_likes enable row level security;
create policy "likes are public" on public.review_likes for select using (true);
create policy "like as yourself" on public.review_likes for insert to authenticated with check (user_id = auth.uid());
create policy "remove own like" on public.review_likes for delete to authenticated using (user_id = auth.uid());

-- 3. Replies (can be edited, never deleted)
create table public.review_replies (
  id bigint generated always as identity primary key,
  review_id bigint not null references public.reviews(id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.review_replies enable row level security;
create policy "replies are public" on public.review_replies for select using (true);
create policy "reply as yourself" on public.review_replies for insert to authenticated with check (user_id = auth.uid());
create policy "edit own reply" on public.review_replies for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create trigger replies_touch before update on public.review_replies
  for each row execute function public.touch_updated_at();

-- 4. Which tables the website may touch
grant select on public.review_likes, public.review_replies to anon, authenticated;
grant insert, delete on public.review_likes to authenticated;
grant insert, update on public.review_replies to authenticated;
