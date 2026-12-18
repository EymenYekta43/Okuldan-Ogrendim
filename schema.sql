create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  city_district text,
  home_lat double precision,
  home_lon double precision,
  emergency_contacts jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists room_maps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  room_name text not null,
  risks jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists quake_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  intensity text,
  lat double precision,
  lon double precision,
  created_at timestamptz default now()
);

create table if not exists emergency_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  event_type text not null,
  target text,
  message text,
  lat double precision,
  lon double precision,
  created_at timestamptz default now()
);

create table if not exists test_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  results jsonb not null,
  created_at timestamptz default now()
);

create table if not exists assembly_points (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  lat double precision not null,
  lon double precision not null,
  confirm_count int default 1,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table room_maps enable row level security;
alter table quake_reports enable row level security;
alter table emergency_logs enable row level security;
alter table test_results enable row level security;
alter table assembly_points enable row level security;

create policy "profiles_own" on profiles for all using (auth.uid() = id);
create policy "room_maps_own" on room_maps for all using (auth.uid() = user_id);
create policy "emergency_logs_own" on emergency_logs for all using (auth.uid() = user_id);
create policy "test_results_own" on test_results for all using (auth.uid() = user_id);
create policy "quake_reports_read" on quake_reports for select using (true);
create policy "quake_reports_insert" on quake_reports for insert with check (auth.uid() = user_id);
create policy "assembly_read" on assembly_points for select using (true);
create policy "assembly_insert" on assembly_points for insert with check (auth.uid() = created_by);
