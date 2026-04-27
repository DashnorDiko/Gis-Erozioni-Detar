import { FeatureGroup, Polyline, Popup } from 'react-leaflet'
import { segmentetErozionit } from '../../data/mockGeoData'

export function ErosionLayer() {
  return (
    <FeatureGroup>
      {segmentetErozionit.map((segment) => (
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
              <h4 className="font-semibold">{segment.emri} - Vija bregdetare 2018</h4>
              <p>{segment.pershkrimi}</p>
            </div>
          </Popup>
        </Polyline>
      ))}
    </FeatureGroup>
  )
}
