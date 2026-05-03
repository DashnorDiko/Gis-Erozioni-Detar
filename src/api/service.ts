import type { MetricsQuery, ShorelineQuery, WaterMeasurementQuery } from './contracts'
import { buildMetrics, REGIONS, SHORELINE_SNAPSHOTS, STATIONS, WATER_MEASUREMENTS } from './data'
import { ApiHttpError } from './errors'
import { paginate } from './query'
import { getInterpolatedTimeAnalytics } from './timeAnalytics'

function isWithinDateRange(isoDate: string, from: Date, to: Date): boolean {
  const value = new Date(isoDate)
  return value >= from && value <= to
}

function isWithinBbox(lat: number, lng: number, bbox: [number, number, number, number]): boolean {
  const [minLng, minLat, maxLng, maxLat] = bbox
  return lng >= minLng && lng <= maxLng && lat >= minLat && lat <= maxLat
}

function stationsByRegion(region: string): Set<string> {
  if (region === 'lezhe') {
    return new Set(['kuna-vain', 'tale'])
  }

  if (region === 'durres') {
    return new Set(STATIONS.map((station) => station.id))
  }

  throw new ApiHttpError(404, 'REGION_NOT_FOUND', `Region "${region}" is not supported.`)
}

export function getStations() {
  return STATIONS
}

export function getWaterMeasurements(query: WaterMeasurementQuery) {
  if (query.stationId && !STATIONS.some((station) => station.id === query.stationId)) {
    throw new ApiHttpError(404, 'STATION_NOT_FOUND', `Station "${query.stationId}" was not found.`)
  }

  const filtered = WATER_MEASUREMENTS.filter((item) => {
    if (!isWithinDateRange(item.measuredAt, query.from, query.to)) {
      return false
    }

    if (query.stationId && item.stationId !== query.stationId) {
      return false
    }

    if (query.bbox && !isWithinBbox(item.coordinates[0], item.coordinates[1], query.bbox)) {
      return false
    }

    return true
  })

  const paginated = paginate(filtered, query.limit, query.offset)
  return paginated
}

export function getShoreline(query: ShorelineQuery) {
  if (query.region && !REGIONS.has(query.region)) {
    throw new ApiHttpError(404, 'REGION_NOT_FOUND', `Region "${query.region}" is not supported.`)
  }

  const filtered = SHORELINE_SNAPSHOTS.filter((snapshot) => {
    if (!isWithinDateRange(snapshot.recordedAt, query.from, query.to)) {
      return false
    }

    if (query.region && snapshot.region !== query.region) {
      return false
    }

    return true
  })

  const paginated = paginate(filtered, query.limit, query.offset)
  return paginated
}

export function getMetrics(query: MetricsQuery) {
  const region = query.region ?? 'durres'
  const stationIds = stationsByRegion(region)

  const measurements = WATER_MEASUREMENTS.filter((measurement) => {
    if (!stationIds.has(measurement.stationId)) {
      return false
    }

    return isWithinDateRange(measurement.measuredAt, query.from, query.to)
  })

  const shorelineSnapshots = SHORELINE_SNAPSHOTS.filter((snapshot) => {
    if (snapshot.region !== region) {
      return false
    }

    return isWithinDateRange(snapshot.recordedAt, query.from, query.to)
  })

  return buildMetrics(region, query.from.toISOString(), query.to.toISOString(), measurements, shorelineSnapshots)
}

export function getTimeAnalytics(nga: Date, deri: Date) {
  return getInterpolatedTimeAnalytics({ nga, deri })
}
