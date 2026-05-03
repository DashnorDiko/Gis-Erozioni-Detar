import { createIssue } from '../helpers'
import type { Coordinate, ValidationIssue } from '../types'

interface GeoJsonFeature {
  properties?: Record<string, unknown>
  geometry?: {
    type?: string
    coordinates?: unknown
  }
}

interface ShorelineRawRow {
  observationId?: unknown
  zoneName?: unknown
  observedAt?: unknown
  coordinates?: unknown
  source?: unknown
}

export interface ParsedShorelineRow {
  [key: string]: unknown
  observationId: unknown
  zoneName: unknown
  observedAt: unknown
  coordinates: unknown
  source: 'geojson' | 'normalized'
}

export interface ShorelineInputParseResult {
  rows: ParsedShorelineRow[]
  issues: ValidationIssue[]
}

function normalizeCoordinatesFromGeoJson(rawCoordinates: unknown): Coordinate[] | null {
  if (!Array.isArray(rawCoordinates)) {
    return null
  }

  if (rawCoordinates.length === 0) {
    return []
  }

  const first = rawCoordinates[0]
  if (Array.isArray(first) && typeof first[0] === 'number') {
    return (rawCoordinates as number[][]).map(([lng, lat]) => [lat, lng])
  }

  if (Array.isArray(first) && Array.isArray(first[0])) {
    const firstLine = first as number[][]
    return firstLine.map(([lng, lat]) => [lat, lng])
  }

  return null
}

function parseGeoJsonFeatures(parsed: unknown): ShorelineInputParseResult {
  if (!parsed || typeof parsed !== 'object') {
    return {
      rows: [],
      issues: [createIssue('INVALID_GEOJSON', 'Përmbajtja GeoJSON është e pavlefshme.')],
    }
  }

  const root = parsed as { type?: unknown; features?: unknown }
  if (root.type !== 'FeatureCollection' || !Array.isArray(root.features)) {
    return {
      rows: [],
      issues: [createIssue('INVALID_GEOJSON', 'GeoJSON duhet të jetë FeatureCollection me listë features.')],
    }
  }

  const rows: ParsedShorelineRow[] = []
  const issues: ValidationIssue[] = []

  root.features.forEach((featureUnknown, index) => {
    const feature = featureUnknown as GeoJsonFeature
    const geometryType = feature.geometry?.type
    if (geometryType !== 'LineString' && geometryType !== 'MultiLineString') {
      issues.push(
        createIssue(
          'INVALID_GEOMETRY_TYPE',
          `Feature ${index + 1} ka geometry të pambështetur (${String(geometryType)}). Lejohen vetëm LineString/MultiLineString.`,
          'geometry.type',
          geometryType,
        ),
      )
      return
    }

    const normalizedCoordinates = normalizeCoordinatesFromGeoJson(feature.geometry?.coordinates)
    if (!normalizedCoordinates) {
      issues.push(
        createIssue(
          'INVALID_FIELD_TYPE',
          `Feature ${index + 1} ka koordinata të pavlefshme në GeoJSON.`,
          'geometry.coordinates',
          feature.geometry?.coordinates,
        ),
      )
      return
    }

    const properties = feature.properties ?? {}
    rows.push({
      observationId: properties.observationId ?? properties.id ?? `feature-${index + 1}`,
      zoneName: properties.zoneName ?? properties.zone ?? properties.name,
      observedAt: properties.observedAt ?? properties.date,
      coordinates: normalizedCoordinates,
      source: 'geojson',
    })
  })

  return { rows, issues }
}

function parseNormalizedRows(parsed: unknown): ShorelineInputParseResult {
  if (!Array.isArray(parsed)) {
    return {
      rows: [],
      issues: [createIssue('INVALID_FIELD_TYPE', 'Inputi i normalizuar duhet të jetë listë objektesh.')],
    }
  }

  const rows: ParsedShorelineRow[] = []
  const issues: ValidationIssue[] = []

  parsed.forEach((row, index) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      issues.push(createIssue('INVALID_FIELD_TYPE', `Rreshti ${index + 1} duhet të jetë objekt.`))
      return
    }

    const normalized = row as ShorelineRawRow
    rows.push({
      observationId: normalized.observationId,
      zoneName: normalized.zoneName,
      observedAt: normalized.observedAt,
      coordinates: normalized.coordinates,
      source: 'normalized',
    })
  })

  return { rows, issues }
}

export function parseShorelineInput(content: string): ShorelineInputParseResult {
  const parsed = JSON.parse(content) as unknown
  if (
    parsed &&
    typeof parsed === 'object' &&
    (parsed as { type?: unknown }).type === 'FeatureCollection' &&
    Array.isArray((parsed as { features?: unknown }).features)
  ) {
    return parseGeoJsonFeatures(parsed)
  }

  return parseNormalizedRows(parsed)
}
