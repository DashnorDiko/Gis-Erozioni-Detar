-- GeoCoast AL core data model
-- Agent 1 (Data Model Owner)

create extension if not exists pgcrypto;
create extension if not exists postgis;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.stations (
  id uuid primary key default gen_random_uuid(),
  station_code text not null unique,
  name_sq text not null,
  region_id text not null,
  sub_zone text,
  location geometry(Point, 4326) not null,
  is_active boolean not null default true,
  source text not null,
  collected_at timestamptz not null,
  ingested_at timestamptz not null default now(),
  quality_flag text not null default 'verified' check (quality_flag in ('verified', 'provisional', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (station_code ~ '^[a-z0-9-]+$'),
  check (char_length(name_sq) >= 3),
  check (char_length(region_id) >= 2),
  check (ingested_at >= collected_at)
);

create index if not exists idx_stations_region_id on public.stations (region_id);
create index if not exists idx_stations_collected_at on public.stations (collected_at desc);
create index if not exists idx_stations_location_gist on public.stations using gist (location);

drop trigger if exists trg_stations_updated_at on public.stations;
create trigger trg_stations_updated_at
before update on public.stations
for each row
execute function public.set_updated_at();

create table if not exists public.water_measurements (
  id bigint generated always as identity primary key,
  station_id uuid not null references public.stations(id) on delete cascade,
  parameter_code text not null,
  value_numeric numeric(12, 3) not null,
  unit text not null,
  status_class text not null check (status_class in ('excellent', 'adequate', 'poor')),
  source text not null,
  collected_at timestamptz not null,
  ingested_at timestamptz not null default now(),
  quality_flag text not null default 'verified' check (quality_flag in ('verified', 'provisional', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (station_id, parameter_code, collected_at, source),
  check (parameter_code in ('ecoli_cfu_100ml', 'ph', 'turbidity_ntu', 'temperature_c')),
  check (value_numeric >= 0),
  check (char_length(unit) >= 1),
  check (ingested_at >= collected_at)
);

create index if not exists idx_water_measurements_station_collected_at
  on public.water_measurements (station_id, collected_at desc);
create index if not exists idx_water_measurements_collected_at
  on public.water_measurements (collected_at desc);
create index if not exists idx_water_measurements_status_class
  on public.water_measurements (status_class);

drop trigger if exists trg_water_measurements_updated_at on public.water_measurements;
create trigger trg_water_measurements_updated_at
before update on public.water_measurements
for each row
execute function public.set_updated_at();

create table if not exists public.shoreline_observations (
  id bigint generated always as identity primary key,
  region_id text not null,
  sub_zone text,
  baseline_year integer not null,
  shoreline geometry(LineString, 4326) not null,
  erosion_distance_m numeric(8, 2) not null,
  source text not null,
  collected_at timestamptz not null,
  ingested_at timestamptz not null default now(),
  quality_flag text not null default 'verified' check (quality_flag in ('verified', 'provisional', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (baseline_year between 1900 and 2100),
  check (erosion_distance_m >= 0),
  check (char_length(region_id) >= 2),
  check (ingested_at >= collected_at)
);

create index if not exists idx_shoreline_observations_region_collected_at
  on public.shoreline_observations (region_id, collected_at desc);
create index if not exists idx_shoreline_observations_collected_at
  on public.shoreline_observations (collected_at desc);
create index if not exists idx_shoreline_observations_shoreline_gist
  on public.shoreline_observations using gist (shoreline);
create unique index if not exists uq_shoreline_observations_natural_key
  on public.shoreline_observations (region_id, coalesce(sub_zone, ''), collected_at, source);

drop trigger if exists trg_shoreline_observations_updated_at on public.shoreline_observations;
create trigger trg_shoreline_observations_updated_at
before update on public.shoreline_observations
for each row
execute function public.set_updated_at();

create table if not exists public.region_metrics_daily (
  metric_date date not null,
  region_id text not null,
  stations_observed integer not null default 0,
  measurements_count integer not null default 0,
  poor_status_count integer not null default 0,
  shoreline_observations_count integer not null default 0,
  avg_erosion_distance_m numeric(8, 2) not null default 0,
  source text not null default 'derived_rollup',
  collected_at timestamptz not null,
  ingested_at timestamptz not null default now(),
  quality_flag text not null default 'derived' check (quality_flag in ('derived', 'provisional')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (metric_date, region_id),
  check (stations_observed >= 0),
  check (measurements_count >= 0),
  check (poor_status_count >= 0),
  check (shoreline_observations_count >= 0),
  check (avg_erosion_distance_m >= 0),
  check (ingested_at >= collected_at)
);

create index if not exists idx_region_metrics_daily_region_date
  on public.region_metrics_daily (region_id, metric_date desc);
create index if not exists idx_region_metrics_daily_metric_date
  on public.region_metrics_daily (metric_date desc);

drop trigger if exists trg_region_metrics_daily_updated_at on public.region_metrics_daily;
create trigger trg_region_metrics_daily_updated_at
before update on public.region_metrics_daily
for each row
execute function public.set_updated_at();
