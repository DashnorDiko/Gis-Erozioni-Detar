import { FeatureGroup, Polyline, Popup } from 'react-leaflet'
import { AnomalyBadge } from '../analytics/AnomalyBadge'
import { TrendIndicator } from '../analytics/TrendIndicator'
import type { ErosionSegmentAnalytics } from '../../types/gis'

interface ErosionLayerProps {
  segmentet: ErosionSegmentAnalytics[]
}

export function ErosionLayer({ segmentet }: ErosionLayerProps) {
  return (
    <FeatureGroup>
      {segmentet.map((segment) => (
        <Polyline
          key={segment.id}
          positions={segment.koordinata}
          pathOptions={{
            color: '#ef4444',
            dashArray: '6, 8',
            weight: 3,
          }}
        >
          <Popup>
            <div className="space-y-1 text-sm">
              <h4 className="font-semibold">{segment.emri} - Ndryshim i vijës bregdetare</h4>
              <p>{segment.pershkrimi}</p>
              <p>Ndryshim i matur: +{segment.ndryshimMetra.toFixed(2)}m</p>
              <div className="flex items-center gap-2">
                <TrendIndicator trend={segment.trend} label="Trend erozioni" />
                {segment.anomali ? <AnomalyBadge count={1} /> : null}
              </div>
            </div>
          </Popup>
        </Polyline>
      ))}
    </FeatureGroup>
  )
}
