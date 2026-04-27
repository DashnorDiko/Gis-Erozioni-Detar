import { useEffect, useState } from 'react'
import { MapContainer, useMap, useMapEvents } from 'react-leaflet'
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '../../data/mockGeoData'
import type { Coordinate, FocusRequest } from '../../types/gis'
import { LayerToggles } from './LayerToggles'
import { MiniMap } from './MiniMap'

interface MapViewProps {
  focusRequest: FocusRequest | null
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

export function MapView({ focusRequest }: MapViewProps) {
  const [miniMapCenter, setMiniMapCenter] = useState<Coordinate>(DEFAULT_CENTER)
  const [miniMapZoom, setMiniMapZoom] = useState(DEFAULT_ZOOM)

  return (
    <section className="relative flex-1">
      <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM} className="h-full w-full" zoomControl>
        <LayerToggles />
        <MapFlyController focusRequest={focusRequest} />
        <MapMovementTracker
          onMove={(center, zoom) => {
            setMiniMapCenter(center)
            setMiniMapZoom(zoom)
          }}
        />
      </MapContainer>
      <MiniMap center={miniMapCenter} zoom={miniMapZoom} />
    </section>
  )
}
