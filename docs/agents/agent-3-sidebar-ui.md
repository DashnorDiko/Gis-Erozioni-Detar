# Agent 3 - Sidebar + Map Focus UI

## Qëllimi
Sidebar-i në shqip kontrollon fokusimin e hartës për dy rajonet kryesore dhe nën-zonat e tyre, duke përdorur një rrjedhë të centralizuar fokusi.

## Skedarët kryesorë
- `src/components/layout/Sidebar.tsx`
- `src/lib/mapFocus.ts`
- `src/App.tsx`
- `src/components/map/MapView.tsx`
- `src/data/mockGeoData.ts`

## Rajonet e implementuara
- `Qarku Lezhë`
  - Fokus: `Erozioni`
  - Stat: `Humbja mesatare: 1.5m-2.5m/vit`
  - Nën-zona: `Shëngjin`, `Kuna-Vain`, `Tale`
- `Qarku Durrës`
  - Fokus: `Cilësia e ujit`
  - Stat: `Stacionet jashtë normës: 25%`
  - Nën-zona: `Lalzi`, `Golem`

## Ikonat (lucide-react)
- `MapPin` për kartën e Lezhës
- `Droplets` për kartën e Durrësit
- `Maximize` si tregues për veprimin e fokusimit

## Legjenda në sidebar
- Vija e erozionit bregdetar: vijë e ndërprerë rozë (referencë historike 2018)
- Marker i cilësisë së ujit:
  - Jeshile: `Shkëlqyer`
  - E verdhë: `Mjaftueshëm`
  - E kuqe: `Dobët`

## Mapping UI -> sjellje -> koordinata
- Kartë rajoni `Qarku Lezhë` -> `createFocusRequest` -> `flyTo([41.74, 19.575], 11)`
- Kartë rajoni `Qarku Durrës` -> `createFocusRequest` -> `flyTo([41.33, 19.47], 11)`
- Buton nën-zone `Shëngjin` -> `createFocusRequest` -> `flyTo([41.81, 19.59], 13)`
- Buton nën-zone `Kuna-Vain` -> `createFocusRequest` -> `flyTo([41.77, 19.57], 14)`
- Buton nën-zone `Tale` -> `createFocusRequest` -> `flyTo([41.705, 19.585], 14)`
- Buton nën-zone `Lalzi` -> `createFocusRequest` -> `flyTo([41.52, 19.5], 13)`
- Buton nën-zone `Golem` -> `createFocusRequest` -> `flyTo([41.28, 19.49], 14)`

## Koordinimi me logjikën e hartës
- `Sidebar` përdor helper-at e përbashkët `focusFromRegion` dhe `focusFromSubZone` nga `src/lib/mapFocus.ts`.
- `App` është pika e vetme që konverton `FocusTarget` në `FocusRequest` me `createFocusRequest`.
- `MapView` ekzekuton vetëm `map.flyTo(...)` kur ndryshon `focusRequest`, duke shmangur dublimet e logjikës së lëvizjes së hartës.
