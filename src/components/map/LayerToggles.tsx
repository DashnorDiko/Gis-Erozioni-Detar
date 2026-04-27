import { LayersControl, TileLayer } from 'react-leaflet'
import { ErosionLayer } from './ErosionLayer'
import { WaterQualityLayer } from './WaterQualityLayer'

const { BaseLayer, Overlay } = LayersControl

export function LayerToggles() {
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
        <ErosionLayer />
      </Overlay>
      <Overlay checked name="Cilësia e Ujit">
        <WaterQualityLayer />
      </Overlay>
    </LayersControl>
  )
}
