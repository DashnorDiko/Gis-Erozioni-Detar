export type Coordinate = [number, number]

export type WaterQualityStatus = 'Shkëlqyer' | 'Mjaftueshëm' | 'Dobët'

export interface ErosionSegment {
  id: string
  emri: string
  koordinata: Coordinate[]
  pershkrimi: string
}

export interface WaterStation {
  id: string
  emri: string
  koordinata: Coordinate
  statusi: WaterQualityStatus
}

export interface SubZone {
  id: string
  emri: string
  qendra: Coordinate
  zoom: number
}

export interface RegionConfig {
  id: string
  emri: string
  fokusi: string
  statistika: string
  qendra: Coordinate
  zoom: number
  nenZona: SubZone[]
}

export interface FocusTarget {
  qendra: Coordinate
  zoom: number
}

export interface FocusRequest extends FocusTarget {
  id: number
}
