import { LayersControl, TileLayer } from 'react-leaflet'
import type { ErosionSegmentAnalytics, ShorelineFeature, WaterStationAnalytics } from '../../types/gis'
import { ErosionLayer } from './ErosionLayer'
import { ShorelineLayer } from './ShorelineLayer'
import { WaterQualityLayer } from './WaterQualityLayer'

const { BaseLayer, Overlay } = LayersControl

interface LayerTogglesProps {
  segmentetErozionit: ErosionSegmentAnalytics[]
  stacionetUjit: WaterStationAnalytics[]
  shorelineFeatures: ShorelineFeature[]
}

export function LayerToggles({ segmentetErozionit, stacionetUjit, shorelineFeatures }: LayerTogglesProps) {
  return (
    <LayersControl position="topright">
      <BaseLayer checked name="Satelit (ESRI)">
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          attribution="Tiles &copy; Esri"
        />
      </BaseLayer>
      <BaseLayer name="Harta Rrugore (OpenStreetMap)">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
      </BaseLayer>
      <Overlay checked name="Erozioni Bregdetar">
        <ErosionLayer segmentet={segmentetErozionit} />
      </Overlay>
      <Overlay checked name="Vija Bregdetare Reale">
        <ShorelineLayer features={shorelineFeatures} />
      </Overlay>
      <Overlay checked name="Cilësia e Ujit">
        <WaterQualityLayer stacionet={stacionetUjit} />
      </Overlay>
    </LayersControl>
  )
}
