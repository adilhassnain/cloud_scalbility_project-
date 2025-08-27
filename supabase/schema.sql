-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- USERS / PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamp with time zone default now()
);

-- Keep email in sync
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Convenience view
create or replace view public.profiles_view as
select id, email, role, created_at from public.profiles;

-- ITEMS
create table if not exists public.items (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamp with time zone default now()
);

-- RLS
alter table public.profiles enable row level security;
alter table public.items enable row level security;

-- profiles policies
drop policy if exists "own_profile_read" on public.profiles;
create policy "own_profile_read"
  on public.profiles for select
  using (auth.uid() = id or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

drop policy if exists "admin_update_profiles" on public.profiles;
create policy "admin_update_profiles"
  on public.profiles for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- items policies
drop policy if exists "insert_own_item" on public.items;
create policy "insert_own_item"
  on public.items for insert
  with check (auth.uid() = user_id);

drop policy if exists "read_own_items_or_admin" on public.items;
create policy "read_own_items_or_admin"
  on public.items for select
  using (
    user_id = auth.uid() or
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Default value for items.user_id via trigger (so we don't need to send it from client)
create or replace function public.set_user_id()
returns trigger as $$
begin
  if new.user_id is null then
    new.user_id := auth.uid();
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_items_before_insert on public.items;
create trigger on_items_before_insert
  before insert on public.items
  for each row execute function public.set_user_id();
