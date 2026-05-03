# Agent 1 - Data Model & Database (Schema Owner)

## Scope delivered
Implemented production-ready relational schema + geospatial support for:
- `stations`
- `water_measurements`
- `shoreline_observations`
- `region_metrics_daily` (derived daily rollup)

Artifacts added:
- `db/migrations/20260503121000_create_geocoast_monitoring_core.sql`
- `db/seeds/20260503121500_seed_geocoast_monitoring_core.sql`
- `db/tests/dataModelArtifacts.test.ts`

## ERD-style explanation (tables + relationships)
- `stations` (1) -> (N) `water_measurements`
  - One station can produce many water measurements over time.
- `shoreline_observations` is independent but keyed by `region_id` / `sub_zone`.
- `region_metrics_daily` is a derived aggregate by `(metric_date, region_id)` and summarizes measurements + shoreline counts.

Relationship summary:
- `water_measurements.station_id` -> `stations.id` (FK, `ON DELETE CASCADE`)
- `shoreline_observations` and `region_metrics_daily` reference regions via constrained text identifiers (`region_id`) to stay adapter-friendly with current frontend region model.

## Table/column design and why it exists

### `stations`
- Identity and location registry for monitoring points.
- Key columns:
  - `id` (UUID PK), `station_code` (stable natural key, unique)
  - `name_sq`, `region_id`, `sub_zone`
  - `location geometry(Point,4326)` for geospatial queries
  - operational metadata: `is_active`
  - ingestion metadata: `source`, `collected_at`, `ingested_at`, `quality_flag`, `created_at`, `updated_at`

### `water_measurements`
- Time-series measurements tied to stations.
- Key columns:
  - `station_id` (FK)
  - `parameter_code` (`ecoli_cfu_100ml`, `ph`, `turbidity_ntu`, `temperature_c`)
  - `value_numeric`, `unit`, `status_class`
  - ingestion metadata fields (same model as above)
- Natural uniqueness: `(station_id, parameter_code, collected_at, source)`.

### `shoreline_observations`
- Stores observed coastline reference lines and erosion measurements.
- Key columns:
  - `region_id`, `sub_zone`, `baseline_year`
  - `shoreline geometry(LineString,4326)`
  - `erosion_distance_m`
  - ingestion metadata fields
- Natural uniqueness via unique index:
  - `(region_id, coalesce(sub_zone,''), collected_at, source)`.

### `region_metrics_daily` (optional derived table)
- Daily rollup for dashboard/API performance:
  - `stations_observed`, `measurements_count`, `poor_status_count`
  - `shoreline_observations_count`, `avg_erosion_distance_m`
- PK: `(metric_date, region_id)`
- Includes full metadata columns to track derivation provenance.

## Validation constraints
- Strong nullability:
  - critical fields are `NOT NULL` across all tables.
- Referential integrity:
  - FK on `water_measurements.station_id`.
- Data quality checks:
  - `quality_flag` constrained per table.
  - `parameter_code` constrained to approved set.
  - non-negative checks for numeric measures/counters.
  - `baseline_year` bounded (`1900..2100`).
  - `ingested_at >= collected_at` across tables.
  - station code regex (`^[a-z0-9-]+$`).
- Update auditing:
  - shared trigger function `set_updated_at()` auto-updates `updated_at` on write.

## Index strategy
- Time-range queries:
  - `water_measurements(collected_at DESC)`
  - `shoreline_observations(collected_at DESC)`
  - `region_metrics_daily(metric_date DESC)`
- Station lookups:
  - `water_measurements(station_id, collected_at DESC)`
  - `stations(station_code)` via unique constraint
- Region filters:
  - `stations(region_id)`
  - `shoreline_observations(region_id, collected_at DESC)`
  - `region_metrics_daily(region_id, metric_date DESC)`
- Geospatial:
  - GIST on `stations.location`
  - GIST on `shoreline_observations.shoreline`

## Seed/sample data structure
Seed file includes a small realistic sample:
- 3 stations (`durres-iliria`, `durres-lalzi`, `lezhe-shengjin`)
- 3 water measurements (mixed quality classes)
- 2 shoreline observations (Lezhe sub-zones)
- 2 daily region metric rows

All seed rows include ingestion metadata (`source`, `collected_at`, `ingested_at`, `quality_flag`) and use PostGIS constructors (`ST_MakePoint`, `ST_GeomFromText`).

## How to run migrations/seeds
Example using `psql` against a Postgres instance with PostGIS:

```bash
psql "$DATABASE_URL" -f db/migrations/20260503121000_create_geocoast_monitoring_core.sql
psql "$DATABASE_URL" -f db/seeds/20260503121500_seed_geocoast_monitoring_core.sql
```

Artifact test (schema/seed presence + required clauses):

```bash
npm run test:data-model
```

## Known limitations / TODOs
- No RLS policies are included yet (should be added once auth roles are finalized).
- `region_id` currently uses text identifiers for compatibility with existing frontend/API adapters; can be normalized to a dedicated `regions` table later.
- `region_metrics_daily` is seeded manually for now; production pipeline should populate it via scheduled rollups/materialized refresh.
- Migration is SQL-first and environment-agnostic; Supabase-specific migration tracking can be layered on top when CLI/project linkage is finalized.

## What I changed
- Added core DB migration with 4 tables, constraints, FK, metadata fields, triggers, and indexes:
  - `db/migrations/20260503121000_create_geocoast_monitoring_core.sql`
- Added realistic seed data:
  - `db/seeds/20260503121500_seed_geocoast_monitoring_core.sql`
- Added focused artifact validation test:
  - `db/tests/dataModelArtifacts.test.ts`
- Added script:
  - `package.json` -> `test:data-model`

## How to test
1. Validate SQL artifacts:
   - `npm run test:data-model`
2. Apply migration + seed on a Postgres/PostGIS database:
   - `psql "$DATABASE_URL" -f db/migrations/20260503121000_create_geocoast_monitoring_core.sql`
   - `psql "$DATABASE_URL" -f db/seeds/20260503121500_seed_geocoast_monitoring_core.sql`
3. Smoke-check frontend remains unaffected:
   - `npm run build`

## Known risks
- Requires PostGIS extension availability in target DB.
- Seed uses fixed sample timestamps and may not represent all edge-case ingest scenarios.
- Without RLS, schema is ready for backend wiring but not yet hardened for direct public access.

## Handoff to next agent
- Wire API/service layer to query these tables while preserving current response contracts in `src/api/contracts.ts`.
- Add integration tests that execute real SQL against seeded DB and validate endpoint parity.
- Introduce RLS policies and role-specific access once auth model is agreed.
