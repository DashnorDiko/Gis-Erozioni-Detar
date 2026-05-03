# Agent 4 - Frontend Time Analytics

## Scope i realizuar
- Integrim frontend me endpoint-e reale për analytics kohore.
- Filtri global i kohës (preset + interval custom) i lidhur me gjithë UI.
- Përditësim dinamik i hartës dhe sidebar-it sipas intervalit.
- Indikatorë trendi dhe badge anomalie për ujë dhe erozion.
- Gjendje `loading`, `empty`, `error` me fallback të kontrolluar.

## Data flow (UI -> API -> state -> map/sidebar)
1. Përdoruesi ndryshon filtrin kohor në `Navbar` (`TimeFilter`).
2. `App` ruan `timeRange` global dhe e kalon tek `useTimeAnalytics`.
3. `useTimeAnalytics` bën debounce (350ms), dërgon kërkesë API (`fetchTimeAnalytics`) dhe menaxhon:
   - `isLoading`
   - `isRefreshing`
   - `error`
   - `data`
4. `analyticsApi` provon endpoint-et:
   - `/api/analytics/time-window`
   - `/api/analytics`
5. Nëse API dështon ose kthen payload të pavlefshëm, aktivizohet adapteri fallback (`buildFallbackPayload`).
6. `App` shpërndan state tek:
   - `MapView` (segmentet/stacionet + status)
   - `Sidebar` (rajonet analytics + status/error/retry)

## Si ndikon filtri kohor në çdo komponent
- `Navbar` / `TimeFilter`
  - Preset: 7d, 30d, 90d.
  - Custom range: input `nga`/`deri`.
- `Sidebar`
  - Rifreskon statistikat e rajoneve.
  - Rifreskon trendin e ujit dhe ndryshimin e erozionit për rajon/nën-zonë.
  - Shfaq badge anomali kur ka përkeqësim.
- `MapView`
  - Rifreskon shtresën e erozionit sipas intervalit.
  - Rifreskon stacionet e ujit dhe trendin për çdo stacion.
  - Tregon banner për `loading/refresh/fallback`.
- `LayerToggles`, `ErosionLayer`, `WaterQualityLayer`
  - Nuk lexojnë më direkt mock data; marrin data nga `App` përmes props.

## Fallback behavior në API failure
- Në `fetchTimeAnalytics`, nëse endpoint-i dështon:
  - Ruhet gabimi në `error`.
  - Aktivizohet payload fallback nga `analyticsAdapter`.
- UI mbetet funksionale:
  - Harta dhe sidebar-i vazhdojnë të shfaqin të dhëna.
  - Përdoruesi sheh mesazh paralajmërues + butonin `Provo përsëri`.
- Kjo është adapter i përkohshëm derisa backend të japë payload final të stabilizuar.

## File changes (modulare dhe reviewable)
- `src/App.tsx`
- `src/components/layout/Navbar.tsx`
- `src/components/layout/Sidebar.tsx`
- `src/components/map/MapView.tsx`
- `src/components/map/LayerToggles.tsx`
- `src/components/map/ErosionLayer.tsx`
- `src/components/map/WaterQualityLayer.tsx`
- `src/components/analytics/TimeFilter.tsx`
- `src/components/analytics/TrendIndicator.tsx`
- `src/components/analytics/AnomalyBadge.tsx`
- `src/hooks/useTimeAnalytics.ts`
- `src/lib/analyticsApi.ts`
- `src/lib/analyticsAdapter.ts`
- `src/lib/timeFilter.ts`
- `src/types/gis.ts`
- `src/lib/timeFilter.test.ts`
- `src/lib/analyticsAdapter.test.ts`
- `package.json` (`test:analytics`)

## Screenshots / checklist i flukseve të testuara
- [x] Ndryshimi i preset-it kohor rifreskon të dhënat pa bllokuar UI.
- [x] Custom range rifreskon map layers dhe statistikat e sidebar-it.
- [x] Trend indicator shfaqet në sidebar dhe popup-e harte.
- [x] Anomaly badge shfaqet për kushte në përkeqësim.
- [x] `loading` dhe `refreshing` shfaqen në hartë/sidebar.
- [x] Skenari i dështimit të API-së përdor fallback dhe butonin retry.
- [x] Lint kalon.
- [x] Testet unit të analytics kalojnë.
- [x] Build prod kalon.

## What I changed
- Hoqa varësinë direkte të `Sidebar` dhe map layers nga `mockGeoData` dhe i kalova në data-flow të centralizuar nga `App`.
- Implementova state global të filtrit kohor dhe hook me debounce + refetch.
- Lidha frontend-in me endpoint-e reale me fallback adapter në rast dështimi.
- Shtova komponentë të dedikuar për trend dhe anomali me tekst/UI në shqip.
- Shtova teste unit për logjikën e kohës dhe fallback analytics.

## How to test
1. `npm install`
2. `npm run lint`
3. `npm run test:analytics`
4. `npm run build`
5. `npm run dev`
6. Në UI:
   - Ndrysho preset-et 7/30/90 ditë.
   - Kalo në periudhë custom dhe ndrysho datat.
   - Verifiko ndryshimet në sidebar dhe popup-et e hartës.
   - Simulo API failure (URL gabim ose endpoint down) dhe verifiko fallback + retry.

## Known risks
- Endpoint-et backend mund të kenë payload ndryshe nga kontrata e pritshme (normalizimi aktual është defensiv por i thjeshtë).
- Fallback analytics përdor heuristika të kontrolluara, jo metrikë reale prod.
- Në mungesë të telemetry backend, anomalia/trendi mbështeten te data e marrë në momentin e fetch-it.

## Handoff to next agent
- Stabilizo kontratën e API-së dhe shto versionim të payload-it (p.sh. `schemaVersion`).
- Shto endpoint të dedikuar për metadata të filtrit kohor (timezone, max history, granularitet).
- Nëse vjen backend i plotë, zëvendëso gradualisht fallback adapter duke mbajtur të njëjtin shape `AnalyticsPayload`.
- Opsionale: shto testim integrues UI (Playwright) për rrjedhën e filtrit kohor.
