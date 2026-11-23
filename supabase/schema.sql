-- Zuvo Live database schema. Run once in Supabase: SQL Editor -> New query -> paste -> Run.

-- ============ PROFILES ============
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'New user',
  avatar_url text,
  city text,
  country text default 'Bangladesh',
  bio text,
  is_host boolean not null default false,
  price_per_min int not null default 100,
  coins int not null default 100,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles readable by everyone" on public.profiles;
create policy "profiles readable by everyone" on public.profiles for select using (true);

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- Users must not be able to give themselves coins from the browser.
create or replace function public.protect_coins() returns trigger
language plpgsql as $$
begin
  if new.coins <> old.coins and auth.role() = 'authenticated' then
    new.coins := old.coins;
  end if;
  return new;
end $$;

drop trigger if exists protect_coins on public.profiles;
create trigger protect_coins before update on public.profiles
  for each row execute function public.protect_coins();

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ CALLS (signaling) ============
create table if not exists public.calls (
  id uuid primary key default gen_random_uuid(),
  caller_id uuid not null references public.profiles(id) on delete cascade,
  callee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'ringing'
    check (status in ('ringing', 'accepted', 'declined', 'missed', 'cancelled', 'ended')),
  room text not null unique default ('call-' || replace(gen_random_uuid()::text, '-', '')),
  created_at timestamptz not null default now(),
  started_at timestamptz,
  ended_at timestamptz,
  check (caller_id <> callee_id)
);

create index if not exists calls_callee_idx on public.calls (callee_id, status);

alter table public.calls enable row level security;

drop policy if exists "participants read calls" on public.calls;
create policy "participants read calls" on public.calls for select
  using (auth.uid() in (caller_id, callee_id));

drop policy if exists "caller creates call" on public.calls;
create policy "caller creates call" on public.calls for insert
  with check (auth.uid() = caller_id and status = 'ringing');

drop policy if exists "participants update call" on public.calls;
create policy "participants update call" on public.calls for update
  using (auth.uid() in (caller_id, callee_id))
  with check (auth.uid() in (caller_id, callee_id));

-- ============ MESSAGES ============
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  text text not null check (char_length(text) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists messages_pair_idx on public.messages (sender_id, receiver_id, created_at);

alter table public.messages enable row level security;

drop policy if exists "participants read messages" on public.messages;
create policy "participants read messages" on public.messages for select
  using (auth.uid() in (sender_id, receiver_id));

drop policy if exists "sender writes message" on public.messages;
create policy "sender writes message" on public.messages for insert
  with check (auth.uid() = sender_id);

-- ============ REALTIME ============
do $$
begin
  begin alter publication supabase_realtime add table public.calls; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.messages; exception when duplicate_object then null; end;
end $$;

-- ============ API ACCESS ============
-- (Row level security above still decides which rows each user can see/change.)
grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant update (name, avatar_url, city, country, bio, is_host, price_per_min) on public.profiles to authenticated;
grant select, insert, update on public.calls to authenticated;
grant select, insert on public.messages to authenticated;
