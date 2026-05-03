import type { Coordinate, WaterQualityStatus } from '../types/gis'

export interface ApiErrorBody {
  error: {
    code: string
    message: string
    details?: string
  }
}

export interface PaginationMeta {
  limit: number
  offset: number
  total: number
  hasMore: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

export interface StationDto {
  id: string
  name: string
  emri: string
  coordinates: Coordinate
  status: WaterQualityStatus
  statusi: WaterQualityStatus
  measuredAt: string
}

export interface WaterMeasurementDto {
  id: string
  stationId: string
  measuredAt: string
  status: WaterQualityStatus
  value: number
  unit: 'cfu/100ml'
  coordinates: Coordinate
}

export interface ShorelinePointDto {
  lat: number
  lng: number
}

export interface ShorelineSnapshotDto {
  id: string
  region: string
  recordedAt: string
  baselineYear: number
  points: ShorelinePointDto[]
}

export interface RegionMetricsDto {
  region: string
  from: string
  to: string
  stationsObserved: number
  measurementsCount: number
  statusBreakdown: Record<WaterQualityStatus, number>
  shorelineSnapshots: number
}

export interface WaterMeasurementQuery {
  from: Date
  to: Date
  stationId?: string
  bbox?: [number, number, number, number]
  limit: number
  offset: number
}

export interface ShorelineQuery {
  from: Date
  to: Date
  region?: string
  limit: number
  offset: number
}

export interface MetricsQuery {
  from: Date
  to: Date
  region?: string
}

export interface TimeAnalyticsQuery {
  nga: Date
  deri: Date
}
