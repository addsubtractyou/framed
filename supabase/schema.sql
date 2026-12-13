-- Framed: database, storage and security rules.
-- Run this whole file once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- It is safe to run again; it skips things that already exist.

-- ---------------------------------------------------------------
-- Profiles: one per account, holds the public username.
-- ---------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null default '',
  bio text not null default '',
  avatar_url text not null default '',
  created_at timestamptz not null default now()
);

-- Added later: profile pictures. Safe to run on an existing database.
alter table public.profiles add column if not exists avatar_url text not null default '';

alter table public.profiles enable row level security;

drop policy if exists "Profiles are public" on public.profiles;
create policy "Profiles are public" on public.profiles
  for select using (true);

drop policy if exists "Users create their own profile" on public.profiles;
create policy "Users create their own profile" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "Users update their own profile" on public.profiles;
create policy "Users update their own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Make a profile automatically when someone signs up.
-- The app sends username and display_name as sign-up metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    lower(new.raw_user_meta_data ->> 'username'),
    coalesce(new.raw_user_meta_data ->> 'display_name', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------
-- Designs: a user can have many portfolio designs.
-- theme, content and slots are JSON so new options need no migration.
-- ---------------------------------------------------------------
create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9-]{1,60}$'),
  title text not null default 'My portfolio',
  template text not null default 'showcase',
  theme jsonb not null default '{}'::jsonb,
  content jsonb not null default '{}'::jsonb,
  slots jsonb not null default '[]'::jsonb,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner, slug)
);

create index if not exists designs_owner_idx on public.designs (owner);

alter table public.designs enable row level security;

drop policy if exists "Owners manage their designs" on public.designs;
create policy "Owners manage their designs" on public.designs
  for all using (auth.uid() = owner) with check (auth.uid() = owner);

drop policy if exists "Anyone can view published designs" on public.designs;
create policy "Anyone can view published designs" on public.designs
  for select using (published = true);

-- ---------------------------------------------------------------
-- Design images: the pieces in each design, in library order.
-- ---------------------------------------------------------------
create table if not exists public.design_images (
  id uuid primary key default gen_random_uuid(),
  design_id uuid not null references public.designs (id) on delete cascade,
  owner uuid not null references public.profiles (id) on delete cascade,
  url text not null,
  path text,
  title text not null default '',
  caption text not null default '',
  price text not null default '',
  position int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists design_images_design_idx on public.design_images (design_id);

alter table public.design_images enable row level security;

drop policy if exists "Owners manage their images" on public.design_images;
create policy "Owners manage their images" on public.design_images
  for all using (auth.uid() = owner)
  with check (
    auth.uid() = owner
    and exists (select 1 from public.designs d where d.id = design_id and d.owner = auth.uid())
  );

drop policy if exists "Anyone can view images of published designs" on public.design_images;
create policy "Anyone can view images of published designs" on public.design_images
  for select using (
    exists (select 1 from public.designs d where d.id = design_id and d.published = true)
  );

-- ---------------------------------------------------------------
-- Storage: uploaded artwork. Each user can only write inside a
-- folder named after their own user id. Files are public to read.
-- ---------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('artworks', 'artworks', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Artwork is public to view" on storage.objects;
create policy "Artwork is public to view" on storage.objects
  for select using (bucket_id = 'artworks');

drop policy if exists "Users upload to their own folder" on storage.objects;
create policy "Users upload to their own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'artworks' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users update their own files" on storage.objects;
create policy "Users update their own files" on storage.objects
  for update to authenticated
  using (bucket_id = 'artworks' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users delete their own files" on storage.objects;
create policy "Users delete their own files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'artworks' and (storage.foldername(name))[1] = auth.uid()::text);
