# Agent 2 - Map Layers

## Qellimi
Implementimi i hartes Leaflet ne `src/components/map/*` sipas specifikimit te Agent 2, me basemap toggle, minimap, dhe 2 layer groups tematike.

## Vendime teknike
- U perdor struktura ekzistuese e ndare ne komponente:
  - `MapView.tsx` per container-in kryesor dhe sinkronizimin me minimap
  - `LayerToggles.tsx` per `LayersControl` (base + overlay)
  - `ErosionLayer.tsx` dhe `WaterQualityLayer.tsx` per overlays
  - `MiniMap.tsx` per minimap te lehte pa plugin shtese
- Default center/zoom mbetet i centralizuar ne `src/data/mockGeoData.ts`:
  - `DEFAULT_CENTER = [41.55, 19.50]`
  - `DEFAULT_ZOOM = 9`
- Basemap-et ne layer control:
  - `ESRI Satellite` (default / checked)
  - `OpenStreetMap`
- Minimap:
  - Pozicionuar poshte-majtas (`bottom-left`) si overlay vizual
  - Sinkronizohet me levizjen dhe zoom-in e hartes kryesore
  - Qellimisht pa nderveprim (`pointer-events-none`) per te mos penguar UX-in e hartes kryesore
- Leaflet marker icon fix:
  - `src/lib/leafletIconFix.ts` patch-once per `L.Icon.Default`
  - Thirrur ne startup ne `src/main.tsx` per te shmangur bug-un klasik te ikones default ne bundler-at React/Vite
- Water quality status mapping:
  - Perdoret `switch` + `assertNever` per exhaustive handling te union type ne TypeScript

## Layer groups te implementuara
### 1) Erozioni Bregdetar (Lezhe focus)
- Polyline te kuqe me stil:
  - `color: #ef4444`
  - `dashArray: "6, 8"`
  - `weight: 3`
- Segmente:
  - Kuna-Vain: `[[41.785, 19.555], [41.776, 19.565], [41.765, 19.575], [41.755, 19.585]]`
  - Tale: `[[41.715, 19.575], [41.710, 19.580], [41.700, 19.590]]`
- Popup:
  - Kontekst: `Vija bregdetare 2018`
  - Tekst: `Toka mes kësaj vije dhe ujit aktual është humbur nga erozioni.`

### 2) Cilësia e Ujit (Durres focus)
- Circle markers sipas statusit:
  - Jeshile = `Shkëlqyer`
  - E verdhe = `Mjaftueshëm`
  - E kuqe = `Dobët`
- Stacionet:
  - `[41.315, 19.450]` Dobët - Plazhi Iliria
  - `[41.300, 19.470]` Mjaftueshëm - Shkëmbi i Kavajës
  - `[41.280, 19.490]` Shkëlqyer - Golem Veri
  - `[41.325, 19.440]` Dobët - Zona e Portit
  - `[41.520, 19.500]` Shkëlqyer - Gjiri i Lalzit Qendër

## Screenshot checklist (manual)
- [ ] Harta hapet me qender `41.55, 19.50` dhe zoom `9`.
- [ ] `ESRI Satellite` eshte basemap default.
- [ ] Ndryshimi `ESRI Satellite` <-> `OpenStreetMap` funksionon nga layer control.
- [ ] Overlay `Erozioni Bregdetar` aktivizohet/caktivizohet.
- [ ] Overlay `Cilësia e Ujit` aktivizohet/caktivizohet.
- [ ] Segmentet e erozionit duken me vije te kuqe te nderprere.
- [ ] Popup i erozionit shfaq tekstin e humbjes se tokes.
- [ ] Stacionet e ujit kane ngjyra sipas statusit.
- [ ] Minimap shfaqet poshte-majtas dhe ndjek levizjen e hartes kryesore.
- [ ] Nuk ka mungese te `leaflet` marker icon assets ne console/network.

## Remaining TODOs
- Integrim i te dhenave reale (GeoJSON/DB) ne vend te `mockGeoData`.
- Filtra kohore per krahasim historik (p.sh. 2018 vs vitet e tjera).
- Legend interactive ne harte me counts sipas statusit te ujit.
- Optional: minimap me bounding box explicit te viewport-it aktual.
