import { useEffect, useState } from 'react'
import { MapContainer, useMap, useMapEvents } from 'react-leaflet'
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '../../data/mockGeoData'
import type {
  Coordinate,
  ErosionSegmentAnalytics,
  FocusRequest,
  ShorelineFeature,
  WaterStationAnalytics,
} from '../../types/gis'
import { LayerToggles } from './LayerToggles'
import { MiniMap } from './MiniMap'

interface MapViewProps {
  focusRequest: FocusRequest | null
  segmentetErozionit: ErosionSegmentAnalytics[]
  stacionetUjit: WaterStationAnalytics[]
  shorelineFeatures: ShorelineFeature[]
  isLoading: boolean
  isRefreshing: boolean
  fallback: boolean
}

interface MapMovementTrackerProps {
  onMove: (center: Coordinate, zoom: number) => void
}

function MapMovementTracker({ onMove }: MapMovementTrackerProps) {
  const map = useMapEvents({
    moveend() {
      const center = map.getCenter()
      onMove([center.lat, center.lng], map.getZoom())
    },
    zoomend() {
      const center = map.getCenter()
      onMove([center.lat, center.lng], map.getZoom())
    },
  })

  return null
}

interface MapFlyControllerProps {
  focusRequest: FocusRequest | null
}

function MapFlyController({ focusRequest }: MapFlyControllerProps) {
  const map = useMap()

  useEffect(() => {
    if (!focusRequest) {
      return
    }

    map.flyTo(focusRequest.qendra, focusRequest.zoom, { duration: 1.1 })
  }, [focusRequest, map])

  return null
}

export function MapView({
  focusRequest,
  segmentetErozionit,
  stacionetUjit,
  shorelineFeatures,
  isLoading,
  isRefreshing,
  fallback,
}: MapViewProps) {
  const [miniMapCenter, setMiniMapCenter] = useState<Coordinate>(DEFAULT_CENTER)
  const [miniMapZoom, setMiniMapZoom] = useState(DEFAULT_ZOOM)

  return (
    <section className="relative flex-1 p-3 md:p-4">
      <div className="h-full overflow-hidden rounded-2xl border border-slate-800/80 shadow-2xl shadow-black/40">
        <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM} className="h-full w-full" zoomControl>
          <LayerToggles
            segmentetErozionit={segmentetErozionit}
            stacionetUjit={stacionetUjit}
            shorelineFeatures={shorelineFeatures}
          />
          <MapFlyController focusRequest={focusRequest} />
          <MapMovementTracker
            onMove={(center, zoom) => {
              setMiniMapCenter(center)
              setMiniMapZoom(zoom)
            }}
          />
        </MapContainer>
      </div>
      <div className="pointer-events-none absolute right-6 top-6 z-[900] hidden items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-2 py-1 text-[11px] text-slate-200 shadow-lg lg:flex">
        <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-cyan-100">Vijë reale: {shorelineFeatures.length}</span>
        <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-rose-100">Erozion: {segmentetErozionit.length}</span>
        <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-emerald-100">Stacione: {stacionetUjit.length}</span>
      </div>
      <div className="pointer-events-none absolute left-6 top-6 z-[1000] flex flex-col gap-2">
        {isLoading ? (
          <span className="rounded-md border border-slate-600 bg-slate-900/90 px-2 py-1 text-xs text-slate-200">
            Duke ngarkuar shtresat...
          </span>
        ) : null}
        {isRefreshing ? (
          <span className="rounded-md border border-cyan-400/40 bg-cyan-500/10 px-2 py-1 text-xs text-cyan-100">
            Përditësim në progres...
          </span>
        ) : null}
        {fallback ? (
          <span className="rounded-md border border-amber-400/40 bg-amber-500/10 px-2 py-1 text-xs text-amber-200">
            Burimi fallback aktiv
          </span>
        ) : null}
      </div>
      <MiniMap center={miniMapCenter} zoom={miniMapZoom} />
    </section>
  )
}
