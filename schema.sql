-- ============================================================
-- Smart Ambulance Dispatch System - Supabase Schema
-- Run this in: Supabase Dashboard → SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── USERS ───────────────────────────────────────────────────
create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text unique,
  phone text,
  role text default 'patient' check (role in ('patient', 'driver', 'admin')),
  created_at timestamptz default now()
);
-- ─── AMBULANCES ───────────────────────────────────────────────
create table if not exists ambulances (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  driver text not null,
  vehicle text unique not null,
  hospital text,
  lat double precision not null,
  lng double precision not null,
  status text default 'available' check (status in ('available', 'busy', 'dispatched', 'maintenance')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ─── HOSPITALS ────────────────────────────────────────────────
create table if not exists hospitals (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  address text,
  lat double precision not null,
  lng double precision not null,
  phone text,
  created_at timestamptz default now()
);

-- ─── REQUESTS ─────────────────────────────────────────────────
create table if not exists requests (
  id uuid primary key default uuid_generate_v4(),
  patient_name text,
  patient_phone text,
  patient_lat double precision not null,
  patient_lng double precision not null,
  ambulance_id uuid references ambulances(id),
  status text default 'pending' check (status in ('pending', 'dispatched', 'completed', 'cancelled')),
  assigned_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz default now()
);

-- ─── SEED HOSPITALS ───────────────────────────────────────────
insert into hospitals (name, address, lat, lng, phone) values
  ('Apollo Hospital', 'Greams Road, Chennai', 13.0637, 80.2456, '+91-44-28294429'),
  ('Fortis Malar Hospital', 'Gandhi Nagar, Adyar', 13.0012, 80.2565, '+91-44-42892222'),
  ('MIOT International', 'Manapakkam, Chennai', 13.0142, 80.1831, '+91-44-22490044'),
  ('Kauvery Hospital', 'Radha Krishnan Salai', 13.0515, 80.2565, '+91-44-40006000'),
  ('Global Hospital', 'Perumbakkam, Chennai', 12.9283, 80.2143, '+91-44-44777777')
on conflict do nothing;

-- ─── SEED AMBULANCES ─────────────────────────────────────────
insert into ambulances (name, driver, vehicle, hospital, lat, lng, status) values
  ('Ambulance Alpha', 'Ravi Kumar', 'MH-01-AM-1001', 'Apollo Hospital', 13.0827, 80.2707, 'available'),
  ('Ambulance Beta', 'Priya Singh', 'MH-01-AM-1002', 'Fortis Hospital', 13.0900, 80.2500, 'available'),
  ('Ambulance Gamma', 'Arjun Mehta', 'MH-01-AM-1003', 'MIOT Hospital', 13.0650, 80.2900, 'available'),
  ('Ambulance Delta', 'Sneha Rao', 'MH-01-AM-1004', 'Kauvery Hospital', 13.1000, 80.2600, 'available'),
  ('Ambulance Echo', 'Karan Patel', 'MH-01-AM-1005', 'Global Hospital', 13.0700, 80.2400, 'available')
on conflict (vehicle) do nothing;

-- ─── POLICIES (Row Level Security) ───────────────────────────
alter table ambulances enable row level security;
alter table requests enable row level security;
alter table hospitals enable row level security;
alter table users enable row level security;

-- Allow public read/write for demo purposes
create policy "Public access ambulances" on ambulances for all using (true) with check (true);
create policy "Public access requests" on requests for all using (true) with check (true);
create policy "Public access hospitals" on hospitals for all using (true) with check (true);
create policy "Public access users" on users for all using (true) with check (true);

-- ─── UPDATED_AT TRIGGER ───────────────────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger ambulances_updated_at
  before update on ambulances
  for each row execute function update_updated_at();

-- ─── VERIFY ──────────────────────────────────────────────────
select 'Schema created successfully!' as message;
select count(*) as total_ambulances from ambulances;
select count(*) as total_hospitals from hospitals;
