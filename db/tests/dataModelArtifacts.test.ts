import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const migrationPath = join(
  process.cwd(),
  'db',
  'migrations',
  '20260503121000_create_geocoast_monitoring_core.sql',
)
const seedPath = join(process.cwd(), 'db', 'seeds', '20260503121500_seed_geocoast_monitoring_core.sql')

function readSql(path: string): string {
  return readFileSync(path, 'utf-8').toLowerCase()
}

describe('GeoCoast AL data model artifacts', () => {
  it('defines required monitoring tables', () => {
    const migrationSql = readSql(migrationPath)

    expect(migrationSql).toContain('create table if not exists public.stations')
    expect(migrationSql).toContain('create table if not exists public.water_measurements')
    expect(migrationSql).toContain('create table if not exists public.shoreline_observations')
    expect(migrationSql).toContain('create table if not exists public.region_metrics_daily')
  })

  it('includes metadata columns for ingestion provenance', () => {
    const migrationSql = readSql(migrationPath)

    expect(migrationSql).toContain('source text not null')
    expect(migrationSql).toContain('collected_at timestamptz not null')
    expect(migrationSql).toContain('ingested_at timestamptz not null')
    expect(migrationSql).toContain('quality_flag text not null')
    expect(migrationSql).toContain('created_at timestamptz not null default now()')
    expect(migrationSql).toContain('updated_at timestamptz not null default now()')
  })

  it('defines query-focused indexes and geospatial indexes', () => {
    const migrationSql = readSql(migrationPath)

    expect(migrationSql).toContain('idx_water_measurements_station_collected_at')
    expect(migrationSql).toContain('idx_shoreline_observations_region_collected_at')
    expect(migrationSql).toContain('idx_stations_region_id')
    expect(migrationSql).toContain('using gist (location)')
    expect(migrationSql).toContain('using gist (shoreline)')
  })

  it('ships seed data for all core tables', () => {
    const seedSql = readSql(seedPath)

    expect(seedSql).toContain('insert into public.stations')
    expect(seedSql).toContain('insert into public.water_measurements')
    expect(seedSql).toContain('insert into public.shoreline_observations')
    expect(seedSql).toContain('insert into public.region_metrics_daily')
  })
})
