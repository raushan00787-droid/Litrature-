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
