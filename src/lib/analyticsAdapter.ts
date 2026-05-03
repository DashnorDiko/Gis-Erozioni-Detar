import {
  regionetKryesore,
  segmentetErozionit,
  stacionetUjit,
} from '../data/mockGeoData'
import type {
  AnalyticsPayload,
  ErosionSegmentAnalytics,
  RegionAnalytics,
  TimeRange,
  TrendDirection,
  WaterQualityStatus,
  WaterStationAnalytics,
} from '../types/gis'

function hashToUnit(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) % 997
  }
  return hash / 997
}

function daysBetween(nga: string, deri: string): number {
  const from = new Date(nga).getTime()
  const to = new Date(deri).getTime()
  const dayMs = 24 * 60 * 60 * 1000
  return Math.max(1, Math.round((to - from) / dayMs))
}

function trendFromDelta(delta: number): TrendDirection {
  if (delta > 0.08) {
    return 'rritje'
  }
  if (delta < -0.08) {
    return 'ulje'
  }
  return 'stabile'
}

function statusWeight(status: WaterQualityStatus): number {
  switch (status) {
    case 'Shkëlqyer':
      return 3
    case 'Mjaftueshëm':
      return 2
    case 'Dobët':
      return 1
    default:
      return assertNever(status)
  }
}

function classifyWaterStation(stationId: string, rangeDays: number): Pick<WaterStationAnalytics, 'trend' | 'trendDelta' | 'anomali'> {
  const raw = hashToUnit(`${stationId}-${rangeDays}`)
  const delta = (raw - 0.5) * 0.8
  const trend = trendFromDelta(delta)

  return {
    trend,
    trendDelta: Number(delta.toFixed(2)),
    anomali: trend === 'ulje' && raw < 0.35,
  }
}

function toWaterStations(range: TimeRange): WaterStationAnalytics[] {
  const rangeDays = daysBetween(range.nga, range.deri)
  return stacionetUjit.map((station) => ({
    ...station,
    ...classifyWaterStation(station.id, rangeDays),
  }))
}

function toErosionSegments(range: TimeRange): ErosionSegmentAnalytics[] {
  const rangeDays = daysBetween(range.nga, range.deri)

  return segmentetErozionit.map((segment) => {
    const raw = hashToUnit(`${segment.id}-${range.nga}-${range.deri}`)
    const delta = Number((raw * (rangeDays / 12)).toFixed(2))

    return {
      ...segment,
      ndryshimMetra: delta,
      trend: trendFromDelta(delta - 0.25),
      anomali: delta > 0.75,
    }
  })
}

function toRegions(range: TimeRange, waters: WaterStationAnalytics[], erosions: ErosionSegmentAnalytics[]): RegionAnalytics[] {
  const averageWater = waters.reduce((total, station) => total + statusWeight(station.statusi), 0) / Math.max(1, waters.length)
  const badTrendCount = waters.filter((station) => station.trend === 'ulje').length
  const totalErosion = erosions.reduce((total, segment) => total + segment.ndryshimMetra, 0)
  const averageErosion = totalErosion / Math.max(1, erosions.length)

  return regionetKryesore.map((region) => {
    const regionRaw = hashToUnit(`${region.id}-${range.nga}-${range.deri}`)
    const regionErosion = Number((averageErosion * (0.7 + regionRaw * 0.6)).toFixed(2))
    const anomalyCount = Math.round((badTrendCount + waters.filter((station) => station.anomali).length) * (0.35 + regionRaw))
    const trendUji: TrendDirection = averageWater < 1.9 ? 'ulje' : averageWater > 2.5 ? 'rritje' : 'stabile'

    const nenZonaAnalytics = region.nenZona.map((subZone) => {
      const subRaw = hashToUnit(`${subZone.id}-${range.nga}-${range.deri}`)
      const subDelta = Number((regionErosion * (0.5 + subRaw * 0.8)).toFixed(2))
      const trend = trendFromDelta(subDelta - 0.3)

      return {
        ...subZone,
        ndryshimMetra: subDelta,
        trend,
        anomali: trend === 'ulje' || subDelta > 0.9,
      }
    })

    return {
      ...region,
      trendUji,
      ndryshimErozioniMetra: regionErosion,
      anomali: anomalyCount > 0,
      anomaliCount: anomalyCount,
      statistika: `Ndryshim erozioni: +${regionErosion.toFixed(2)}m | Stacione në rënie: ${badTrendCount}`,
      nenZonaAnalytics,
    }
  })
}

export function buildFallbackPayload(range: TimeRange, message?: string): AnalyticsPayload {
  const stacionet = toWaterStations(range)
  const segmentet = toErosionSegments(range)
  const rajonet = toRegions(range, stacionet, segmentet)

  return {
    gjeneruarNe: new Date().toISOString(),
    range,
    rajonet,
    segmentetErozionit: segmentet,
    stacionetUjit: stacionet,
    fallback: true,
    mesazh: message,
  }
}

function assertNever(value: never): never {
  throw new Error(`Status i panjohur: ${String(value)}`)
}
