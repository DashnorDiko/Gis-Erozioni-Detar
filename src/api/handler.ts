import type { ApiErrorBody } from './contracts'
import { ApiHttpError } from './errors'
import { parseMetricsQuery, parseShorelineQuery, parseTimeAnalyticsQuery, parseWaterMeasurementQuery } from './query'
import { getMetrics, getShoreline, getStations, getTimeAnalytics, getWaterMeasurements } from './service'

interface ApiRequestLike {
  method?: string
  url?: string
}

interface ApiResponseLike {
  statusCode: number
  setHeader: (name: string, value: string) => void
  end: (body: string) => void
}

function writeJson(res: ApiResponseLike, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

function writeError(res: ApiResponseLike, err: unknown) {
  if (err instanceof ApiHttpError) {
    const payload: ApiErrorBody = {
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    }
    writeJson(res, err.status, payload)
    return
  }

  const payload: ApiErrorBody = {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Unexpected API error.',
    },
  }
  writeJson(res, 500, payload)
}

function paginatedBody<T>(data: T[], limit: number, offset: number, total: number, hasMore: boolean) {
  return {
    data,
    meta: {
      limit,
      offset,
      total,
      hasMore,
    },
  }
}

export function handleApiRequest(req: ApiRequestLike, res: ApiResponseLike): boolean {
  if (!req.url || req.method !== 'GET') {
    return false
  }

  const url = new URL(req.url, 'http://localhost')
  const path = url.pathname

  try {
    if (path === '/api/stations') {
      writeJson(res, 200, { data: getStations() })
      return true
    }

    if (path === '/api/water-measurements') {
      const query = parseWaterMeasurementQuery(url.searchParams)
      const result = getWaterMeasurements(query)
      writeJson(res, 200, paginatedBody(result.data, query.limit, query.offset, result.total, result.hasMore))
      return true
    }

    if (path === '/api/shoreline') {
      const query = parseShorelineQuery(url.searchParams)
      const result = getShoreline(query)
      writeJson(res, 200, paginatedBody(result.data, query.limit, query.offset, result.total, result.hasMore))
      return true
    }

    if (path === '/api/metrics') {
      const query = parseMetricsQuery(url.searchParams)
      const result = getMetrics(query)
      writeJson(res, 200, { data: result })
      return true
    }

    if (path === '/api/analytics' || path === '/api/analytics/time-window') {
      const query = parseTimeAnalyticsQuery(url.searchParams)
      const result = getTimeAnalytics(query.nga, query.deri)
      writeJson(res, 200, result)
      return true
    }
  } catch (err) {
    writeError(res, err)
    return true
  }

  return false
}
