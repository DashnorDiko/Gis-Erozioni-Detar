# Agent 2 - Ingestion & Data Quality

## Scope i implementuar
Ky modul shton pipeline real ingestion për:
- të dhëna tabulare të cilësisë së ujit (CSV, TSV, CSV me `;`, ose JSON tabular),
- vëzhgime shoreline si GeoJSON (FeatureCollection) ose input i normalizuar JSON.

Rrjedha është `raw -> validated/clean` dhe ruan gjithashtu `rejected` me reason codes.

## Skedarët kryesorë
- `scripts/runIngestion.ts`
- `src/ingestion/pipeline.ts`
- `src/ingestion/parsers/csvLike.ts`
- `src/ingestion/parsers/waterQualityInput.ts`
- `src/ingestion/parsers/shorelineInput.ts`
- `src/ingestion/validation/waterQualityValidation.ts`
- `src/ingestion/validation/shorelineValidation.ts`
- `src/ingestion/types.ts`
- `src/ingestion/constants.ts`

## Accepted input formats

### Water quality
- `.csv` (delimiter `,` ose `;`)
- `.tsv` / tekst tabular me tab delimiter
- `.json` (array objektesh tabulare)

Fushat e mbështetura (me alias):
- `stationId` (`station_id`, `station`)
- `stationName` (`station_name`, `name`)
- `observedAt` (`observed_at`, `date`, `sample_date`)
- `latitude` (`lat`)
- `longitude` (`lng`, `lon`)
- `ph` (`pH`)
- `dissolvedOxygenMgL` (`dissolved_oxygen`, `oxygen_mg_l`)
- `turbidityNtu` (`turbidity`, `turbidity_ntu`)
- `nitrateMgL` (`nitrate`, `nitrate_mg_l`)

### Shoreline observations
- `.geojson` / `.json` me `FeatureCollection`:
  - pranon `LineString` dhe `MultiLineString`
  - kthen koordinatat në format `[lat, lng]`
- `.json` i normalizuar:
  - listë objektesh me `observationId`, `zoneName`, `observedAt`, `coordinates`

## Validation rules list

### 1) Required fields
- Water: të gjitha fushat e listuara sipër janë të detyrueshme.
- Shoreline: `observationId`, `zoneName`, `observedAt`, `coordinates`.

Reason code: `MISSING_REQUIRED_FIELD`

### 2) Type/format checks
- Data (`observedAt`) duhet të jetë ISO date (`YYYY-MM-DD` ose ISO timestamp).
- Fushat numerike duhet të parse-ohen si numër valid.
- `coordinates` duhet të jetë listë pikash `[lat, lng]`.
- Shoreline coordinates duhet të kenë minimumi 2 pika.

Reason codes: `INVALID_DATE_FORMAT`, `INVALID_NUMBER_FORMAT`, `INVALID_FIELD_TYPE`, `INVALID_GEOJSON`, `INVALID_GEOMETRY_TYPE`

### 3) Coordinate bounds
- `latitude` në `[-90, 90]`
- `longitude` në `[-180, 180]`

Reason code: `INVALID_COORDINATE_BOUNDS`

### 4) Domain checks (measurement ranges)
- `ph`: `0..14`
- `dissolvedOxygenMgL`: `0..20`
- `turbidityNtu`: `0..1000`
- `nitrateMgL`: `0..50`

Reason code: `OUT_OF_DOMAIN_RANGE`

### 5) Duplicate detection logic
- `DUPLICATE_ROW`: row fingerprint i njëjtë (duplikat ekzakt i payload-it).
- `DUPLICATE_ENTITY`:
  - Water: `stationId + observedAt`
  - Shoreline: `observationId + observedAt`

Reason codes: `DUPLICATE_ROW`, `DUPLICATE_ENTITY`

## Raw -> validated/clean flow
1. Parse input sipas dataset-it (`water` ose `shoreline`).
2. Kalim në validator për çdo rresht me context dedup.
3. Ndarje në:
   - `cleanRows` (vetëm rreshta valid),
   - `rejectedRows` (me listë reasons për secilin rresht).
4. Gjenerim i `report.json` me numërime dhe `reasonCodeCounts`.

Output-et ruhen në:
- `data/ingestion/output/water/{clean.json,rejected.json,report.json}`
- `data/ingestion/output/shoreline/{clean.json,rejected.json,report.json}`

## Idempotency strategy
Pipeline runner përdor SHA-256 hash të përmbajtjes së skedarit input.
- Çelësi i batch-it: `dataset + absoluteInputPath + inputHash`.
- Nëse batch ekziston në state dhe nuk jepet `--force`, ingestion skip-ohet.
- State ruhet te: `data/ingestion/state/batches.json` (e konfigurueshme me `--state-file`).

Kjo e bën ri-ekzekutimin me të njëjtin file deterministic dhe pa dublim të importit.

## Sample error report
Shembull real nga ekzekutimi mbi sample files:

- `row 4 | DUPLICATE_ROW: Rreshti është duplikat ekzakt i një rreshti të mëparshëm.`
- `row 4 | DUPLICATE_ENTITY [field=stationId]: Kombinimi stationId + observedAt është duplikat në këtë batch.`
- `row 5 | INVALID_DATE_FORMAT [field=observedAt]: Data duhet të jetë në format ISO (p.sh. 2026-04-20).`
- `row 6 | INVALID_COORDINATE_BOUNDS [field=latitude]: Koordinata latitude=141.52 është jashtë kufijve (-90..90).`
- `row 7 | OUT_OF_DOMAIN_RANGE [field=ph]: Vlera ph=16 është jashtë intervalit të lejuar (0..14).`

Expected outputs të sample-ve:
- `data/ingestion/examples/expected/water/*`
- `data/ingestion/examples/expected/shoreline/*`

## Run commands (local)
- Water only:
  - `npm run ingest:water`
- Shoreline only:
  - `npm run ingest:shoreline`
- Të dy dataset-et:
  - `npm run ingest:all`

Me input custom:
- `npx tsx scripts/runIngestion.ts --dataset water --input-water ./path/to/water.csv`
- `npx tsx scripts/runIngestion.ts --dataset shoreline --input-shoreline ./path/to/shoreline.geojson`
- `npx tsx scripts/runIngestion.ts --dataset all --input-water ./water.csv --input-shoreline ./shoreline.geojson`

Flags:
- `--force` për të bypass idempotency skip dhe ri-procesuar batch-in.
- `--out-dir` për output folder custom.
- `--state-file` për state file custom.

## What I changed
- Shtova pipeline ingestion modular për water + shoreline.
- Shtova parserë për CSV/TSV/JSON tabular dhe GeoJSON/normalized JSON.
- Shtova validatorë me reason codes, bounds checks, domain checks, format checks.
- Shtova dedup logic në nivel row fingerprint + entity key.
- Shtova runner CLI me idempotency state file.
- Shtova sample inputs dhe expected outputs.
- Shtova teste unit për rrjedhën e ingestion.

## How to test
1. `npm run test:ingestion`
2. `npm run ingest:all`
3. Kontrollo:
   - `data/ingestion/output/water/report.json`
   - `data/ingestion/output/shoreline/report.json`
4. Ri-ekzekuto `npm run ingest:all` pa `--force` dhe verifiko mesazhin e skip-it idempotent.
5. `npm run build`

## Known risks
- Parser-i CSV është lightweight dhe nuk mbulon çdo edge-case të Excel exports shumë komplekse.
- Për `MultiLineString`, aktualisht merret segmenti i parë.
- Domain ranges janë heuristika fillestare; mund të kërkojnë kalibrim sipas standardeve zyrtare.

## Handoff to next agent
- Nëse duhet scheduler/cron, përdor `scripts/runIngestion.ts` si entrypoint dhe kalo vetëm path-et e input-it.
- Për integrim API/UI, konsumoni `clean.json` dhe `report.json` nga output folder.
- Nëse vijnë kolona të reja, shtoni alias te `WATER_FIELD_ALIASES` dhe domain checks në `constants.ts`.
