export type Coordinate = [number, number]

export type IngestionReasonCode =
  | 'MISSING_REQUIRED_FIELD'
  | 'INVALID_DATE_FORMAT'
  | 'INVALID_NUMBER_FORMAT'
  | 'INVALID_COORDINATE_BOUNDS'
  | 'DUPLICATE_ROW'
  | 'DUPLICATE_ENTITY'
  | 'OUT_OF_DOMAIN_RANGE'
  | 'INVALID_GEOJSON'
  | 'INVALID_GEOMETRY_TYPE'
  | 'INVALID_FIELD_TYPE'
  | 'INSUFFICIENT_SPATIAL_COVERAGE'

export interface ValidationIssue {
  code: IngestionReasonCode
  message: string
  field?: string
  value?: unknown
}

export interface RejectedRow<T> {
  rowNumber: number
  raw: T
  reasons: ValidationIssue[]
}

export interface ValidationContext {
  seenRowFingerprints: Set<string>
  seenEntityKeys: Set<string>
}

export interface WaterQualityRecord {
  stationId: string
  stationName: string
  observedAt: string
  latitude: number
  longitude: number
  ph: number
  dissolvedOxygenMgL: number
  turbidityNtu: number
  nitrateMgL: number
}

export interface ShorelineObservationRecord {
  observationId: string
  zoneName: string
  observedAt: string
  coordinates: Coordinate[]
  source: 'geojson' | 'normalized'
}

export interface IngestionResult<TClean, TRaw> {
  dataset: 'water' | 'shoreline'
  processedAt: string
  cleanRows: TClean[]
  rejectedRows: RejectedRow<TRaw>[]
}

export interface IngestionReport {
  dataset: 'water' | 'shoreline'
  inputFile: string
  inputHash: string
  processedAt: string
  totalRows: number
  validRows: number
  rejectedRows: number
  skippedAsDuplicateRows: number
  reasonCodeCounts: Partial<Record<IngestionReasonCode, number>>
}
