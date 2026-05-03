import { COORDINATE_LIMITS, WATER_DOMAIN_LIMITS } from '../constants'
import { createIssue, hashableRow, normalizeNumber, trimToString } from '../helpers'
import type { ValidationContext, ValidationIssue, WaterQualityRecord } from '../types'

const WATER_FIELD_ALIASES = {
  stationId: ['stationId', 'station_id', 'station'],
  stationName: ['stationName', 'station_name', 'name'],
  observedAt: ['observedAt', 'observed_at', 'date', 'sample_date'],
  latitude: ['latitude', 'lat'],
  longitude: ['longitude', 'lng', 'lon'],
  ph: ['ph', 'pH'],
  dissolvedOxygenMgL: ['dissolvedOxygenMgL', 'dissolved_oxygen', 'oxygen_mg_l'],
  turbidityNtu: ['turbidityNtu', 'turbidity', 'turbidity_ntu'],
  nitrateMgL: ['nitrateMgL', 'nitrate', 'nitrate_mg_l'],
} as const

function getRawValue(rawRow: Record<string, unknown>, aliases: readonly string[]): unknown {
  for (const alias of aliases) {
    if (Object.prototype.hasOwnProperty.call(rawRow, alias)) {
      return rawRow[alias]
    }
  }

  return undefined
}

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}(?:[T ][\d:.+-Z]*)?$/.test(value)) {
    return false
  }

  return !Number.isNaN(Date.parse(value))
}

function validateCoordinate(field: 'latitude' | 'longitude', value: number, issues: ValidationIssue[]): void {
  const limits = COORDINATE_LIMITS[field]
  if (value < limits.min || value > limits.max) {
    issues.push(
      createIssue(
        'INVALID_COORDINATE_BOUNDS',
        `Koordinata ${field}=${value} është jashtë kufijve (${limits.min}..${limits.max}).`,
        field,
        value,
      ),
    )
  }
}

function validateDomainRange(
  field: keyof typeof WATER_DOMAIN_LIMITS,
  value: number,
  issues: ValidationIssue[],
): void {
  const limits = WATER_DOMAIN_LIMITS[field]
  if (value < limits.min || value > limits.max) {
    issues.push(
      createIssue(
        'OUT_OF_DOMAIN_RANGE',
        `Vlera ${field}=${value} është jashtë intervalit të lejuar (${limits.min}..${limits.max}).`,
        field,
        value,
      ),
    )
  }
}

function parseRequiredText(
  rawRow: Record<string, unknown>,
  fieldKey: keyof typeof WATER_FIELD_ALIASES,
  issues: ValidationIssue[],
): string {
  const value = trimToString(getRawValue(rawRow, WATER_FIELD_ALIASES[fieldKey]))
  if (value.length === 0) {
    issues.push(createIssue('MISSING_REQUIRED_FIELD', `Fusha e detyrueshme ${fieldKey} mungon.`, fieldKey))
  }

  return value
}

function parseRequiredNumber(
  rawRow: Record<string, unknown>,
  fieldKey: keyof typeof WATER_FIELD_ALIASES,
  issues: ValidationIssue[],
): number {
  const rawValue = getRawValue(rawRow, WATER_FIELD_ALIASES[fieldKey])
  const parsed = normalizeNumber(rawValue)
  if (parsed === null) {
    issues.push(
      createIssue(
        'INVALID_NUMBER_FORMAT',
        `Fusha ${fieldKey} duhet të jetë numër i vlefshëm.`,
        fieldKey,
        rawValue,
      ),
    )
    return Number.NaN
  }

  return parsed
}

export interface WaterValidationOutcome {
  cleanRecord: WaterQualityRecord | null
  issues: ValidationIssue[]
}

export function validateWaterQualityRow(
  rawRow: Record<string, unknown>,
  context: ValidationContext,
): WaterValidationOutcome {
  const issues: ValidationIssue[] = []
  const rowFingerprint = hashableRow(rawRow)
  if (context.seenRowFingerprints.has(rowFingerprint)) {
    issues.push(createIssue('DUPLICATE_ROW', 'Rreshti është duplikat ekzakt i një rreshti të mëparshëm.'))
  } else {
    context.seenRowFingerprints.add(rowFingerprint)
  }

  const stationId = parseRequiredText(rawRow, 'stationId', issues)
  const stationName = parseRequiredText(rawRow, 'stationName', issues)
  const observedAt = parseRequiredText(rawRow, 'observedAt', issues)
  if (observedAt.length > 0 && !isIsoDate(observedAt)) {
    issues.push(
      createIssue('INVALID_DATE_FORMAT', 'Data duhet të jetë në format ISO (p.sh. 2026-04-20).', 'observedAt', observedAt),
    )
  }

  const latitude = parseRequiredNumber(rawRow, 'latitude', issues)
  const longitude = parseRequiredNumber(rawRow, 'longitude', issues)
  const ph = parseRequiredNumber(rawRow, 'ph', issues)
  const dissolvedOxygenMgL = parseRequiredNumber(rawRow, 'dissolvedOxygenMgL', issues)
  const turbidityNtu = parseRequiredNumber(rawRow, 'turbidityNtu', issues)
  const nitrateMgL = parseRequiredNumber(rawRow, 'nitrateMgL', issues)

  if (!Number.isNaN(latitude)) {
    validateCoordinate('latitude', latitude, issues)
  }
  if (!Number.isNaN(longitude)) {
    validateCoordinate('longitude', longitude, issues)
  }
  if (!Number.isNaN(ph)) {
    validateDomainRange('ph', ph, issues)
  }
  if (!Number.isNaN(dissolvedOxygenMgL)) {
    validateDomainRange('dissolvedOxygenMgL', dissolvedOxygenMgL, issues)
  }
  if (!Number.isNaN(turbidityNtu)) {
    validateDomainRange('turbidityNtu', turbidityNtu, issues)
  }
  if (!Number.isNaN(nitrateMgL)) {
    validateDomainRange('nitrateMgL', nitrateMgL, issues)
  }

  const entityKey = `${stationId}::${observedAt}`
  if (stationId.length > 0 && observedAt.length > 0) {
    if (context.seenEntityKeys.has(entityKey)) {
      issues.push(
        createIssue('DUPLICATE_ENTITY', 'Kombinimi stationId + observedAt është duplikat në këtë batch.', 'stationId'),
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
      stationId,
      stationName,
      observedAt,
      latitude,
      longitude,
      ph,
      dissolvedOxygenMgL,
      turbidityNtu,
      nitrateMgL,
    },
    issues,
  }
}
