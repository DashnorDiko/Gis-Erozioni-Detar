import type { IngestionReasonCode, ValidationIssue } from './types'

export function createIssue(
  code: IngestionReasonCode,
  message: string,
  field?: string,
  value?: unknown,
): ValidationIssue {
  return {
    code,
    message,
    field,
    value,
  }
}

export function canonicalizeValue(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalizeValue(item)).join(',')}]`
  }

  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b))
    return `{${entries.map(([key, nested]) => `${key}:${canonicalizeValue(nested)}`).join(',')}}`
  }

  return String(value)
}

export function hashableRow(value: unknown): string {
  return canonicalizeValue(value)
}

export function trimToString(value: unknown): string {
  if (typeof value === 'string') {
    return value.trim()
  }

  if (value === null || value === undefined) {
    return ''
  }

  return String(value).trim()
}

export function normalizeNumber(value: unknown): number | null {
  const normalized = trimToString(value).replace(',', '.')
  if (normalized.length === 0) {
    return null
  }

  const parsed = Number(normalized)
  if (Number.isNaN(parsed)) {
    return null
  }

  return parsed
}
