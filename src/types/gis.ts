export type Coordinate = [number, number]

export type WaterQualityStatus = 'Shkëlqyer' | 'Mjaftueshëm' | 'Dobët'
export type TrendDirection = 'rritje' | 'ulje' | 'stabile'
export type TimePreset = '7d' | '30d' | '90d' | 'custom'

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

export interface TimeRange {
  nga: string
  deri: string
  preset: TimePreset
}

export interface WaterStationAnalytics extends WaterStation {
  trend: TrendDirection
  trendDelta: number
  anomali: boolean
}

export interface ErosionSegmentAnalytics extends ErosionSegment {
  ndryshimMetra: number
  trend: TrendDirection
  anomali: boolean
}

export interface SubZoneAnalytics extends SubZone {
  ndryshimMetra: number
  trend: TrendDirection
  anomali: boolean
}

export interface RegionAnalytics extends RegionConfig {
  trendUji: TrendDirection
  ndryshimErozioniMetra: number
  anomali: boolean
  anomaliCount: number
  statistika: string
  nenZonaAnalytics: SubZoneAnalytics[]
}

export interface AnalyticsPayload {
  gjeneruarNe: string
  range: TimeRange
  rajonet: RegionAnalytics[]
  segmentetErozionit: ErosionSegmentAnalytics[]
  stacionetUjit: WaterStationAnalytics[]
  fallback: boolean
  mesazh?: string
}

export interface ShorelineFeature {
  observationId: string
  zoneName: string
  regionId: 'durres' | 'lezhe'
  observedAt: string
  coordinates: Coordinate[]
}

export interface ShorelineFilter {
  regionId: 'all' | 'durres' | 'lezhe'
  observationId: 'all' | string
}

export interface AdvancedAnalyticsFilters {
  waterStatus: 'all' | WaterQualityStatus
  waterTrend: 'all' | TrendDirection
  erosionTrend: 'all' | TrendDirection
  anomaliesOnly: boolean
  erosionMin: number
  erosionMax: number
}
