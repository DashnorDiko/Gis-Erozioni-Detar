import { CircleMarker, FeatureGroup, Popup } from 'react-leaflet'
import { AnomalyBadge } from '../analytics/AnomalyBadge'
import { TrendIndicator } from '../analytics/TrendIndicator'
import type { WaterQualityStatus, WaterStationAnalytics } from '../../types/gis'

function assertNever(value: never): never {
  throw new Error(`Status i panjohur: ${String(value)}`)
}

function statusColor(status: WaterQualityStatus): string {
  switch (status) {
    case 'Shkëlqyer':
      return '#22c55e'
    case 'Mjaftueshëm':
      return '#facc15'
    case 'Dobët':
      return '#ef4444'
    default:
      return assertNever(status)
  }
}

interface WaterQualityLayerProps {
  stacionet: WaterStationAnalytics[]
}

export function WaterQualityLayer({ stacionet }: WaterQualityLayerProps) {
  return (
    <FeatureGroup>
      {stacionet.map((station) => (
        <CircleMarker
          key={station.id}
          center={station.koordinata}
          radius={9}
          pathOptions={{
            color: statusColor(station.statusi),
            fillColor: statusColor(station.statusi),
            fillOpacity: 0.75,
            weight: 2,
          }}
        >
          <Popup>
            <div className="space-y-1 text-sm">
              <h4 className="font-semibold">{station.emri}</h4>
              <p>Statusi i ujit: {station.statusi}</p>
              <p>Ndryshim trendi: {station.trendDelta > 0 ? '+' : ''}{station.trendDelta.toFixed(2)}</p>
              <div className="flex items-center gap-2">
                <TrendIndicator trend={station.trend} label="Trend cilësie" />
                {station.anomali ? <AnomalyBadge count={1} /> : null}
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </FeatureGroup>
  )
}
