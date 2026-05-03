import type { MetricsQuery, ShorelineQuery, TimeAnalyticsQuery, WaterMeasurementQuery } from './contracts'
import { ApiHttpError } from './errors'

const DEFAULT_WINDOW_DAYS = 365
const DEFAULT_LIMIT = 100
const MAX_LIMIT = 500

function parseIsoDate(rawValue: string | null, key: string): Date | undefined {
  if (!rawValue) {
    return undefined
  }

  const value = new Date(rawValue)
  if (Number.isNaN(value.getTime())) {
    throw new ApiHttpError(400, 'INVALID_DATE', `Query param "${key}" must be a valid ISO-8601 date.`)
  }

  return value
}

function parseWindow(search: URLSearchParams): { from: Date; to: Date } {
  const to = parseIsoDate(search.get('to'), 'to') ?? new Date()
  const from = parseIsoDate(search.get('from'), 'from') ?? new Date(to.getTime() - DEFAULT_WINDOW_DAYS * 86_400_000)

  if (from > to) {
    throw new ApiHttpError(400, 'INVALID_RANGE', 'Query param "from" must be earlier than or equal to "to".')
  }

  return { from, to }
}

function parseBoundedInteger(raw: string | null, key: string, fallback: number): number {
  if (!raw) {
    return fallback
  }

  const value = Number(raw)
  if (!Number.isInteger(value) || value < 0) {
    throw new ApiHttpError(400, 'INVALID_NUMBER', `Query param "${key}" must be a non-negative integer.`)
  }

  return value
}

function parseLimit(search: URLSearchParams): number {
  const limit = parseBoundedInteger(search.get('limit'), 'limit', DEFAULT_LIMIT)
  if (limit < 1 || limit > MAX_LIMIT) {
    throw new ApiHttpError(400, 'INVALID_LIMIT', `Query param "limit" must be between 1 and ${MAX_LIMIT}.`)
  }
  return limit
}

function parseOffset(search: URLSearchParams): number {
  return parseBoundedInteger(search.get('offset'), 'offset', 0)
}

function parseBbox(raw: string | null): [number, number, number, number] | undefined {
  if (!raw) {
    return undefined
  }

  const parts = raw.split(',').map((part) => Number(part.trim()))
  if (parts.length !== 4 || parts.some((value) => Number.isNaN(value))) {
    throw new ApiHttpError(
      400,
      'INVALID_BBOX',
      'Query param "bbox" must be in "minLng,minLat,maxLng,maxLat" format.',
    )
  }

  const [minLng, minLat, maxLng, maxLat] = parts
  if (minLng > maxLng || minLat > maxLat) {
    throw new ApiHttpError(400, 'INVALID_BBOX_RANGE', 'BBox min values must be lower than max values.')
  }

  return [minLng, minLat, maxLng, maxLat]
}

export function parseWaterMeasurementQuery(search: URLSearchParams): WaterMeasurementQuery {
  const { from, to } = parseWindow(search)
  const stationId = search.get('stationId') ?? undefined

  return {
    from,
    to,
    stationId,
    bbox: parseBbox(search.get('bbox')),
    limit: parseLimit(search),
    offset: parseOffset(search),
  }
}

export function parseShorelineQuery(search: URLSearchParams): ShorelineQuery {
  const { from, to } = parseWindow(search)
  const region = search.get('region') ?? undefined

  return {
    from,
    to,
    region,
    limit: parseLimit(search),
    offset: parseOffset(search),
  }
}

export function parseMetricsQuery(search: URLSearchParams): MetricsQuery {
  const { from, to } = parseWindow(search)
  const region = search.get('region') ?? undefined

  return { from, to, region }
}

export function parseTimeAnalyticsQuery(search: URLSearchParams): TimeAnalyticsQuery {
  const nga = parseIsoDate(search.get('nga'), 'nga') ?? parseIsoDate(search.get('from'), 'from')
  const deri = parseIsoDate(search.get('deri'), 'deri') ?? parseIsoDate(search.get('to'), 'to')

  if (!nga || !deri) {
    throw new ApiHttpError(
      400,
      'INVALID_RANGE',
      'Query params "nga" and "deri" are required (or fallback aliases "from" and "to").',
    )
  }

  if (nga > deri) {
    throw new ApiHttpError(400, 'INVALID_RANGE', 'Query param "nga" must be earlier than or equal to "deri".')
  }

  return { nga, deri }
}

export function paginate<T>(items: T[], limit: number, offset: number): { data: T[]; total: number; hasMore: boolean } {
  const data = items.slice(offset, offset + limit)
  const total = items.length
  const hasMore = offset + limit < total
  return { data, total, hasMore }
}
