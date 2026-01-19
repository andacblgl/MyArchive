-- 1. PROFILES (Linked to Auth)
create table public.profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  onboarding_completed boolean default false,
  created_at timestamptz default now()
);

-- 2. LOCATIONS (Recursive Matryoshka Structure)
create table public.locations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  parent_id uuid references public.locations(id) on delete cascade, 
  name text not null,
  type text check (type in ('root', 'room', 'furniture', 'container')), 
  path_tokens text, -- Optional: for easier breadcrumb/search
  created_at timestamptz default now()
);

-- 3. ITEMS
create table public.items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) not null,
  location_id uuid references public.locations(id) on delete cascade not null,
  name text not null,
  quantity integer default 1,
  category text default 'General',
  tags text[],
  created_at timestamptz default now()
);

-- 4. AUTOMATIC PROFILE CREATION TRIGGER
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. SECURITY (RLS)
alter table profiles enable row level security;
alter table locations enable row level security;
alter table items enable row level security;

create policy "Users can only access their own profiles" on profiles for all using (auth.uid() = id);
create policy "Users can only access their own locations" on locations for all using (auth.uid() = user_id);
create policy "Users can only access their own items" on items for all using (auth.uid() = user_id);
