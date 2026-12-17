-- AURELIS community publishing schema
-- Run this once in Supabase Dashboard > SQL Editor.
-- Public readers can only read published stories. Authors can manage only their own rows.

create extension if not exists pgcrypto;

create table if not exists public.aurelis_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  display_name text not null,
  bio text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists aurelis_profiles_username_lower_uidx
  on public.aurelis_profiles (lower(username));

create table if not exists public.aurelis_stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.aurelis_profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  summary text not null default '' check (char_length(summary) <= 500),
  content text not null default '',
  category text not null default 'Fiction',
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create index if not exists aurelis_stories_published_idx
  on public.aurelis_stories (published_at desc)
  where status = 'published';

create index if not exists aurelis_stories_author_updated_idx
  on public.aurelis_stories (author_id, updated_at desc);

alter table public.aurelis_profiles enable row level security;
alter table public.aurelis_stories enable row level security;

revoke all on public.aurelis_profiles from anon, authenticated;
revoke all on public.aurelis_stories from anon, authenticated;

grant select on public.aurelis_profiles to anon, authenticated;
grant insert, update, delete on public.aurelis_profiles to authenticated;

grant select on public.aurelis_stories to anon, authenticated;
grant insert, update, delete on public.aurelis_stories to authenticated;

drop policy if exists "Public can view author profiles" on public.aurelis_profiles;
create policy "Public can view author profiles"
  on public.aurelis_profiles for select
  to anon, authenticated
  using (true);

drop policy if exists "Users create their own author profile" on public.aurelis_profiles;
create policy "Users create their own author profile"
  on public.aurelis_profiles for insert
  to authenticated
  with check (id = (select auth.uid()));

drop policy if exists "Users update their own author profile" on public.aurelis_profiles;
create policy "Users update their own author profile"
  on public.aurelis_profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "Users delete their own author profile" on public.aurelis_profiles;
create policy "Users delete their own author profile"
  on public.aurelis_profiles for delete
  to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Published stories are public and drafts are private" on public.aurelis_stories;
create policy "Published stories are public and drafts are private"
  on public.aurelis_stories for select
  to anon, authenticated
  using (
    status = 'published'
    or author_id = (select auth.uid())
  );

drop policy if exists "Authors can create stories for themselves" on public.aurelis_stories;
create policy "Authors can create stories for themselves"
  on public.aurelis_stories for insert
  to authenticated
  with check (author_id = (select auth.uid()));

drop policy if exists "Authors can update their own stories" on public.aurelis_stories;
create policy "Authors can update their own stories"
  on public.aurelis_stories for update
  to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

drop policy if exists "Authors can delete their own stories" on public.aurelis_stories;
create policy "Authors can delete their own stories"
  on public.aurelis_stories for delete
  to authenticated
  using (author_id = (select auth.uid()));

 
-- Reader reports. Platform administrators review pending reports in the Supabase Dashboard.
create table if not exists public.aurelis_story_reports (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.aurelis_stories(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('copyright', 'harassment', 'private_information', 'unsafe_content', 'other')),
  details text not null default '' check (char_length(details) <= 500),
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'dismissed')),
  created_at timestamptz not null default now()
);

alter table public.aurelis_story_reports enable row level security;
revoke all on public.aurelis_story_reports from anon, authenticated;
grant insert, select on public.aurelis_story_reports to authenticated;

drop policy if exists "Readers can submit a report as themselves" on public.aurelis_story_reports;
create policy "Readers can submit a report as themselves"
  on public.aurelis_story_reports for insert
  to authenticated
  with check (reporter_id = (select auth.uid()));

drop policy if exists "Readers can view their own reports" on public.aurelis_story_reports;
create policy "Readers can view their own reports"
  on public.aurelis_story_reports for select
  to authenticated
  using (reporter_id = (select auth.uid()));

 
-- =========================================================
-- AURELIS FEATURE PACK: chapters, cover metadata, shelves,
-- reading progress and follows. Safe to run more than once.
-- =========================================================
alter table public.aurelis_stories
  add column if not exists cover_url text,
  add column if not exists language text not null default 'English',
  add column if not exists content_rating text not null default 'Teen',
  add column if not exists content_notes text[] not null default '{}',
  add column if not exists completion_status text not null default 'Ongoing',
  add column if not exists chapters jsonb not null default '[]'::jsonb,
  add column if not exists updated_at timestamptz not null default now();

create index if not exists aurelis_stories_search_idx
  on public.aurelis_stories using gin (
    to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(summary,'') || ' ' || coalesce(category,''))
  );

create table if not exists public.aurelis_shelf (
  user_id uuid not null references auth.users(id) on delete cascade,
  story_id uuid not null references public.aurelis_stories(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key(user_id, story_id)
);
alter table public.aurelis_shelf enable row level security;
revoke all on public.aurelis_shelf from anon, authenticated;
grant select, insert, delete on public.aurelis_shelf to authenticated;
drop policy if exists "Readers manage their own shelf" on public.aurelis_shelf;
create policy "Readers manage their own shelf" on public.aurelis_shelf
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create table if not exists public.aurelis_reading_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  story_id uuid not null references public.aurelis_stories(id) on delete cascade,
  chapter_index integer not null default 0 check (chapter_index >= 0),
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  updated_at timestamptz not null default now(),
  primary key(user_id, story_id)
);
alter table public.aurelis_reading_progress enable row level security;
revoke all on public.aurelis_reading_progress from anon, authenticated;
grant select, insert, update, delete on public.aurelis_reading_progress to authenticated;
drop policy if exists "Readers manage their own progress" on public.aurelis_reading_progress;
create policy "Readers manage their own progress" on public.aurelis_reading_progress
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create table if not exists public.aurelis_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  author_id uuid not null references public.aurelis_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(follower_id, author_id),
  check (follower_id <> author_id)
);
alter table public.aurelis_follows enable row level security;
revoke all on public.aurelis_follows from anon, authenticated;
grant select, insert, delete on public.aurelis_follows to authenticated;
drop policy if exists "Members manage their own follows" on public.aurelis_follows;
create policy "Members manage their own follows" on public.aurelis_follows
  for all to authenticated
  using (follower_id = (select auth.uid()))
  with check (follower_id = (select auth.uid()));

-- Public cover images; uploads are restricted to the signed-in user's folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('aurelis-covers', 'aurelis-covers', true, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 3145728,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view AURELIS covers" on storage.objects;
create policy "Public can view AURELIS covers" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'aurelis-covers');

drop policy if exists "Members upload covers to their own folder" on storage.objects;
create policy "Members upload covers to their own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'aurelis-covers' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Members update covers in their own folder" on storage.objects;
create policy "Members update covers in their own folder" on storage.objects
  for update to authenticated
  using (bucket_id = 'aurelis-covers' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'aurelis-covers' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Members delete covers in their own folder" on storage.objects;
create policy "Members delete covers in their own folder" on storage.objects
  for delete to authenticated
  using (bucket_id = 'aurelis-covers' and (storage.foldername(name))[1] = (select auth.uid())::text);

 
-- Story likes are private per member; only aggregate totals are publicly readable.
create table if not exists public.aurelis_story_likes (
  user_id uuid not null references auth.users(id) on delete cascade,
  story_id uuid not null references public.aurelis_stories(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(user_id, story_id)
);
alter table public.aurelis_story_likes enable row level security;
revoke all on public.aurelis_story_likes from anon, authenticated;
grant select, insert, delete on public.aurelis_story_likes to authenticated;
drop policy if exists "Members manage their own story likes" on public.aurelis_story_likes;
create policy "Members manage their own story likes" on public.aurelis_story_likes
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create table if not exists public.aurelis_story_stats (
  story_id uuid primary key references public.aurelis_stories(id) on delete cascade,
  like_count integer not null default 0 check (like_count >= 0)
);
alter table public.aurelis_story_stats enable row level security;
revoke all on public.aurelis_story_stats from anon, authenticated;
grant select on public.aurelis_story_stats to anon, authenticated;
drop policy if exists "Anyone can read aggregate story likes" on public.aurelis_story_stats;
create policy "Anyone can read aggregate story likes" on public.aurelis_story_stats
  for select to anon, authenticated using (true);

create or replace function public.aurelis_update_story_like_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (tg_op = 'INSERT') then
    insert into public.aurelis_story_stats(story_id, like_count)
    values (new.story_id, 1)
    on conflict (story_id) do update
      set like_count = public.aurelis_story_stats.like_count + 1;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.aurelis_story_stats
      set like_count = greatest(like_count - 1, 0)
      where story_id = old.story_id;
    return old;
  end if;
  return null;
end;
$$;

revoke execute on function public.aurelis_update_story_like_count() from public, anon, authenticated;

drop trigger if exists aurelis_story_likes_after_insert on public.aurelis_story_likes;
create trigger aurelis_story_likes_after_insert
  after insert on public.aurelis_story_likes
  for each row execute function public.aurelis_update_story_like_count();

drop trigger if exists aurelis_story_likes_after_delete on public.aurelis_story_likes;
create trigger aurelis_story_likes_after_delete
  after delete on public.aurelis_story_likes
  for each row execute function public.aurelis_update_story_like_count();

 
-- Keep publishing metadata aligned with the age-appropriate UI choices.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'aurelis_story_rating_allowed') then
    alter table public.aurelis_stories
      add constraint aurelis_story_rating_allowed
      check (content_rating in ('Everyone','Teen')) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'aurelis_story_completion_allowed') then
    alter table public.aurelis_stories
      add constraint aurelis_story_completion_allowed
      check (completion_status in ('Ongoing','Completed','On hiatus')) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'aurelis_story_notes_allowed') then
    alter table public.aurelis_stories
      add constraint aurelis_story_notes_allowed
      check (content_notes <@ array['Mild violence','Strong language','Sensitive themes']::text[]) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'aurelis_story_tags_limit') then
    alter table public.aurelis_stories
      add constraint aurelis_story_tags_limit
      check (cardinality(tags) <= 8) not valid;
  end if;
end $$;

alter table public.aurelis_stories validate constraint aurelis_story_rating_allowed;
alter table public.aurelis_stories validate constraint aurelis_story_completion_allowed;
alter table public.aurelis_stories validate constraint aurelis_story_notes_allowed;
alter table public.aurelis_stories validate constraint aurelis_story_tags_limit;
