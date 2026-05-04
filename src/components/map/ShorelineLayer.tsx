import { FeatureGroup, Polyline, Popup } from 'react-leaflet'
import type { ShorelineFeature } from '../../types/gis'

interface ShorelineLayerProps {
  features: ShorelineFeature[]
}

export function ShorelineLayer({ features }: ShorelineLayerProps) {
  return (
    <FeatureGroup>
      {features.map((feature) => (
        <Polyline
          key={feature.observationId}
          positions={feature.coordinates}
          pathOptions={{
            color: '#22d3ee',
            weight: 2.5,
            opacity: 0.9,
          }}
        >
          <Popup>
            <div className="space-y-1 text-sm">
              <h4 className="font-semibold">{feature.zoneName}</h4>
              <p>ID: {feature.observationId}</p>
              <p>Rajoni: {feature.regionId === 'durres' ? 'Durrës' : 'Lezhë'}</p>
              <p>Data e vrojtimit: {feature.observedAt}</p>
              <p>Pika në vijë: {feature.coordinates.length}</p>
            </div>
          </Popup>
        </Polyline>
      ))}
    </FeatureGroup>
  )
}
