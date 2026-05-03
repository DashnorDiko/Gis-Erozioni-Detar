import { COORDINATE_LIMITS } from '../constants'
import { createIssue, hashableRow, trimToString } from '../helpers'
import type { Coordinate, ShorelineObservationRecord, ValidationContext, ValidationIssue } from '../types'

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}(?:[T ][\d:.+-Z]*)?$/.test(value)) {
    return false
  }

  return !Number.isNaN(Date.parse(value))
}

function validateCoordinate(lat: number, lng: number, issues: ValidationIssue[], index: number): void {
  if (lat < COORDINATE_LIMITS.latitude.min || lat > COORDINATE_LIMITS.latitude.max) {
    issues.push(
      createIssue(
        'INVALID_COORDINATE_BOUNDS',
        `Koordinata e pikës ${index + 1} ka latitude jashtë kufijve: ${lat}.`,
        'coordinates',
        [lat, lng],
      ),
    )
  }

  if (lng < COORDINATE_LIMITS.longitude.min || lng > COORDINATE_LIMITS.longitude.max) {
    issues.push(
      createIssue(
        'INVALID_COORDINATE_BOUNDS',
        `Koordinata e pikës ${index + 1} ka longitude jashtë kufijve: ${lng}.`,
        'coordinates',
        [lat, lng],
      ),
    )
  }
}

function normalizeCoordinates(raw: unknown, issues: ValidationIssue[]): Coordinate[] {
  if (!Array.isArray(raw)) {
    issues.push(createIssue('INVALID_FIELD_TYPE', 'Fusha coordinates duhet të jetë listë pikash [lat, lng].', 'coordinates', raw))
    return []
  }

  const normalized: Coordinate[] = []
  raw.forEach((point, index) => {
    if (!Array.isArray(point) || point.length < 2) {
      issues.push(createIssue('INVALID_FIELD_TYPE', `Pika ${index + 1} nuk është çift [lat, lng].`, 'coordinates', point))
      return
    }

    const lat = Number(point[0])
    const lng = Number(point[1])
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      issues.push(createIssue('INVALID_NUMBER_FORMAT', `Pika ${index + 1} ka koordinata jo-numerike.`, 'coordinates', point))
      return
    }

    validateCoordinate(lat, lng, issues, index)
    normalized.push([lat, lng])
  })

  if (normalized.length < 2) {
    issues.push(createIssue('INVALID_FIELD_TYPE', 'Coordinates duhet të kenë të paktën 2 pika për shoreline.', 'coordinates'))
  }

  return normalized
}

export interface ShorelineValidationOutcome {
  cleanRecord: ShorelineObservationRecord | null
  issues: ValidationIssue[]
}

export function validateShorelineRow(
  rawRow: Record<string, unknown>,
  context: ValidationContext,
): ShorelineValidationOutcome {
  const issues: ValidationIssue[] = []
  const rowFingerprint = hashableRow(rawRow)
  if (context.seenRowFingerprints.has(rowFingerprint)) {
    issues.push(createIssue('DUPLICATE_ROW', 'Rreshti është duplikat ekzakt i një rreshti të mëparshëm.'))
  } else {
    context.seenRowFingerprints.add(rowFingerprint)
  }

  const observationId = trimToString(rawRow.observationId)
  const zoneName = trimToString(rawRow.zoneName)
  const observedAt = trimToString(rawRow.observedAt)
  const source = trimToString(rawRow.source) === 'geojson' ? 'geojson' : 'normalized'
  const coordinates = normalizeCoordinates(rawRow.coordinates, issues)

  if (observationId.length === 0) {
    issues.push(createIssue('MISSING_REQUIRED_FIELD', 'Fusha observationId mungon.', 'observationId'))
  }
  if (zoneName.length === 0) {
    issues.push(createIssue('MISSING_REQUIRED_FIELD', 'Fusha zoneName mungon.', 'zoneName'))
  }
  if (observedAt.length === 0) {
    issues.push(createIssue('MISSING_REQUIRED_FIELD', 'Fusha observedAt mungon.', 'observedAt'))
  } else if (!isIsoDate(observedAt)) {
    issues.push(
      createIssue('INVALID_DATE_FORMAT', 'observedAt duhet të jetë datë ISO (p.sh. 2026-04-20).', 'observedAt', observedAt),
    )
  }

  const entityKey = `${observationId}::${observedAt}`
  if (observationId.length > 0 && observedAt.length > 0) {
    if (context.seenEntityKeys.has(entityKey)) {
      issues.push(
        createIssue('DUPLICATE_ENTITY', 'Kombinimi observationId + observedAt është duplikat në batch.', 'observationId'),
      )
    } else {
      context.seenEntityKeys.add(entityKey)
    }
  }

  if (issues.length > 0) {
    return { cleanRecord: null, issues }
  }

  return {
    cleanRecord: {
      observationId,
      zoneName,
      observedAt,
      coordinates,
      source,
    },
    issues,
  }
}
