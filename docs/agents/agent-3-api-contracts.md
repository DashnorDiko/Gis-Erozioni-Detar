# Agent 3 - API Contracts

## Endpoint catalog

### `GET /api/stations`
- Returns station registry for map/UI filters.
- Response is typed and stable with compatibility aliases (`name` + `emri`, `status` + `statusi`).

### `GET /api/water-measurements?from&to&bbox&stationId&limit&offset`
- Returns time-filtered water measurements.
- Supports optional spatial filter (`bbox=minLng,minLat,maxLng,maxLat`).
- Supports optional station filter (`stationId`).
- Paginated response (`limit`, `offset`).

### `GET /api/shoreline?from&to&region&limit&offset`
- Returns shoreline snapshots filtered by time window and optional region.
- Paginated response (`limit`, `offset`).

### `GET /api/metrics?from&to&region`
- Returns aggregate metrics for one region over the selected time range.
- Non-paginated because payload is a single aggregate object.

## Request params + defaults

### Shared date parameters
- `from` (optional, ISO-8601): lower bound (inclusive).
- `to` (optional, ISO-8601): upper bound (inclusive).
- Default window when omitted: `to = now`, `from = to - 365 days`.
- Validation: `from <= to`, else `400 INVALID_RANGE`.

### Pagination parameters (where supported)
- `limit` (optional): default `100`, range `1..500`.
- `offset` (optional): default `0`, must be non-negative integer.

### Endpoint-specific
- `/api/water-measurements`
  - `stationId` (optional): exact station identifier.
  - `bbox` (optional): `minLng,minLat,maxLng,maxLat`.
- `/api/shoreline`
  - `region` (optional): currently `lezhe | durres`.
- `/api/metrics`
  - `region` (optional): defaults to `durres`.

## Response schema examples

### `GET /api/stations`
```json
{
  "data": [
    {
      "id": "iliria",
      "name": "Plazhi Iliria",
      "emri": "Plazhi Iliria",
      "coordinates": [41.315, 19.45],
      "status": "Dobët",
      "statusi": "Dobët",
      "measuredAt": "2024-01-15T09:00:00.000Z"
    }
  ]
}
```

### `GET /api/water-measurements?stationId=iliria&limit=2&offset=0`
```json
{
  "data": [
    {
      "id": "iliria-1",
      "stationId": "iliria",
      "measuredAt": "2024-01-15T09:00:00.000Z",
      "status": "Dobët",
      "value": 290,
      "unit": "cfu/100ml",
      "coordinates": [41.315, 19.45]
    }
  ],
  "meta": {
    "limit": 2,
    "offset": 0,
    "total": 5,
    "hasMore": true
  }
}
```

### `GET /api/shoreline?region=lezhe`
```json
{
  "data": [
    {
      "id": "lezhe-2018-kuna-vain",
      "region": "lezhe",
      "recordedAt": "2018-06-01T00:00:00.000Z",
      "baselineYear": 2018,
      "points": [
        { "lat": 41.785, "lng": 19.555 }
      ]
    }
  ],
  "meta": {
    "limit": 100,
    "offset": 0,
    "total": 2,
    "hasMore": false
  }
}
```

### `GET /api/metrics?region=durres`
```json
{
  "data": {
    "region": "durres",
    "from": "2025-05-03T09:01:00.000Z",
    "to": "2026-05-03T09:01:00.000Z",
    "stationsObserved": 5,
    "measurementsCount": 25,
    "statusBreakdown": {
      "Shkëlqyer": 10,
      "Mjaftueshëm": 5,
      "Dobët": 10
    },
    "shorelineSnapshots": 1
  }
}
```

## Error codes/messages
- `400 INVALID_DATE`: `from`/`to` is not valid ISO-8601.
- `400 INVALID_RANGE`: `from` is later than `to`.
- `400 INVALID_NUMBER`: `offset` (or numeric param) is not a non-negative integer.
- `400 INVALID_LIMIT`: `limit` out of allowed range.
- `400 INVALID_BBOX`: malformed bbox format.
- `400 INVALID_BBOX_RANGE`: bbox min values are greater than max values.
- `404 STATION_NOT_FOUND`: unknown `stationId`.
- `404 REGION_NOT_FOUND`: unknown `region`.
- `500 INTERNAL_ERROR`: unexpected server failure.

Error body shape:
```json
{
  "error": {
    "code": "INVALID_DATE",
    "message": "Query param \"from\" must be a valid ISO-8601 date.",
    "details": "optional detail"
  }
}
```

## Performance notes (index/filter assumptions)
- Current implementation is an in-memory adapter to keep API contracts stable while database wiring is finalized.
- Filtering order prioritizes time predicates first, then optional station/region/bbox for reduced candidate sets.
- Pagination (`limit/offset`) is applied after filtering to cap response size.
- DB-ready assumptions (from existing schema) for efficient production migration:
  - `water_measurements (station_id, collected_at DESC)`
  - `water_measurements (collected_at DESC)`
  - `shoreline_observations (region_code, collected_at DESC)`
  - `GIST(stations.geom)` for bbox-related point filtering
  - `GIST(shoreline_observations.shoreline_reference)` for geospatial line queries
- Temporary adapter note: routes are served through Vite middleware (`configureServer` and `configurePreviewServer`) until dedicated backend deployment is introduced.

## What I changed
- Added typed API contracts and shared error model in `src/api/contracts.ts` and `src/api/errors.ts`.
- Added query validation + pagination utilities in `src/api/query.ts`.
- Added modular service layer with time-aware filtering, region/station guards, bbox filtering, and metrics aggregation in `src/api/service.ts`.
- Added route handler exposing:
  - `GET /api/stations`
  - `GET /api/water-measurements`
  - `GET /api/shoreline`
  - `GET /api/metrics`
  in `src/api/handler.ts`.
- Wired API routes into Vite dev/preview middleware in `vite.config.ts`.
- Added focused API tests:
  - `src/api/query.test.ts`
  - `src/api/service.test.ts`

## How to test
1. Run unit tests:
   - `npm run test:ingestion`
   - `npx vitest run src/api`
2. Start app:
   - `npm run dev`
3. Verify endpoints manually:
   - `/api/stations`
   - `/api/water-measurements?from=2024-01-01T00:00:00.000Z&to=2024-12-31T23:59:59.999Z&limit=5`
   - `/api/water-measurements?bbox=19.40,41.20,19.60,41.60`
   - `/api/shoreline?region=lezhe&from=2018-01-01T00:00:00.000Z&to=2018-12-31T23:59:59.999Z`
   - `/api/metrics?region=durres`
4. Validate error behavior:
   - `/api/water-measurements?from=bad-date`
   - `/api/shoreline?region=unknown`

## Known risks
- API currently serves from in-memory seed-derived data; it is contract-stable but not yet reading live Postgres rows.
- Region-to-station mapping is currently explicit in service logic for compatibility and should be replaced by DB-driven joins.
- `offset` pagination can degrade at high offsets once backed by large tables; keyset pagination can be added later without breaking existing clients.

## Handoff to next agent
- Replace adapter data in `src/api/data.ts` with real DB access (Supabase/Postgres query layer) while preserving response contracts.
- Keep query parsing and error codes unchanged to avoid frontend breakage.
- Add integration tests against seeded DB (`db/seeds/001_geocoast_sample_data.sql`) once backend runtime environment is connected.
