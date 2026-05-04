import { MapContainer, TileLayer } from 'react-leaflet'
import type { Coordinate } from '../../types/gis'

interface MiniMapProps {
  center: Coordinate
  zoom: number
}

export function MiniMap({ center, zoom }: MiniMapProps) {
  return (
    <div className="pointer-events-none absolute bottom-6 left-6 z-[500] h-32 w-44 overflow-hidden rounded-xl border border-slate-700 bg-slate-900/80 shadow-xl shadow-black/40">
      <MapContainer
        center={center}
        zoom={Math.max(zoom - 4, 4)}
        zoomControl={false}
        dragging={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        boxZoom={false}
        keyboard={false}
        attributionControl={false}
        className="h-full w-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
      </MapContainer>
    </div>
  )
}
