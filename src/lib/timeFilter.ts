import type { TimePreset, TimeRange } from '../types/gis'

const DAY_MS = 24 * 60 * 60 * 1000

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function rangeFromPreset(preset: TimePreset, baseDate = new Date()): TimeRange {
  const deri = new Date(baseDate)
  const nga = new Date(baseDate)

  switch (preset) {
    case '7d':
      nga.setTime(nga.getTime() - 7 * DAY_MS)
      break
    case '30d':
      nga.setTime(nga.getTime() - 30 * DAY_MS)
      break
    case '90d':
      nga.setTime(nga.getTime() - 90 * DAY_MS)
      break
    case 'custom':
      nga.setTime(nga.getTime() - 30 * DAY_MS)
      break
    default:
      return assertNever(preset)
  }

  return {
    nga: toIsoDate(nga),
    deri: toIsoDate(deri),
    preset,
  }
}

export function formatRangeLabel(range: TimeRange): string {
  if (range.preset === '7d') {
    return '7 ditët e fundit'
  }
  if (range.preset === '30d') {
    return '30 ditët e fundit'
  }
  if (range.preset === '90d') {
    return '90 ditët e fundit'
  }

  return `${range.nga} - ${range.deri}`
}

export function normalizeRange(range: TimeRange): TimeRange {
  if (range.nga <= range.deri) {
    return range
  }

  return {
    ...range,
    nga: range.deri,
    deri: range.nga,
  }
}

function assertNever(value: never): never {
  throw new Error(`Preset i panjohur: ${String(value)}`)
}
