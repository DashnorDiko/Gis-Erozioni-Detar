import { idwInterpolate } from './interpolation'
import {
  EROSION_SAMPLES,
  REGION_CONFIGS,
  SHORELINE_FEATURES,
  SHORELINE_CORRIDOR_POINTS,
  WATER_SAMPLES,
  statusFromScore,
  timeRangeFromDates,
  waterScoreFromEcoli,
} from './realDataset'
import type { AnalyticsPayload, ErosionSegmentAnalytics, RegionAnalytics, TrendDirection, WaterStationAnalytics } from '../types/gis'
import type { TimeAnalyticsQuery } from './contracts'

interface InterpolationPoint {
  value: number
  previousValue: number
}

const BASELINE_COMPARISON_YEAR = 2014
const CURRENT_COMPARISON_YEAR = 2024

function trendFromDelta(delta: number): TrendDirection {
  if (delta > 0.12) {
    return 'rritje'
  }
  if (delta < -0.12) {
    return 'ulje'
  }
  return 'stabile'
}

function mean(values: number[]): number {
  if (values.length === 0) {
    return 0
  }
  return values.reduce((total, value) => total + value, 0) / values.length
}

function yearFromIsoDate(isoDate: string): number {
  return new Date(isoDate).getUTCFullYear()
}

function pickClosestYearSample<T extends { observedAt: string }>(samples: T[], targetYear: number): T | undefined {
  const exact = samples.find((sample) => yearFromIsoDate(sample.observedAt) === targetYear)
  if (exact) {
    return exact
  }

  return samples.reduce<T | undefined>((closest, sample) => {
    if (!closest) {
      return sample
    }

    const sampleDistance = Math.abs(yearFromIsoDate(sample.observedAt) - targetYear)
    const closestDistance = Math.abs(yearFromIsoDate(closest.observedAt) - targetYear)
    if (sampleDistance < closestDistance) {
      return sample
    }

    if (sampleDistance === closestDistance && yearFromIsoDate(sample.observedAt) < yearFromIsoDate(closest.observedAt)) {
      return sample
    }

    return closest
  }, undefined)
}

function waterSamplesByComparisonPeriod(): {
  baseline: Array<{ coordinate: [number, number]; value: number }>
  current: Array<{ coordinate: [number, number]; value: number }>
} {
  const samplesByStation = new Map<string, (typeof WATER_SAMPLES)>()
  for (const sample of WATER_SAMPLES) {
    const existing = samplesByStation.get(sample.stationId)
    if (existing) {
      existing.push(sample)
      continue
    }
    samplesByStation.set(sample.stationId, [sample])
  }

  const baseline: Array<{ coordinate: [number, number]; value: number }> = []
  const current: Array<{ coordinate: [number, number]; value: number }> = []

  for (const stationSamples of samplesByStation.values()) {
    const baselineSample = pickClosestYearSample(stationSamples, BASELINE_COMPARISON_YEAR)
    const currentSample = pickClosestYearSample(stationSamples, CURRENT_COMPARISON_YEAR)
    if (!baselineSample || !currentSample) {
      continue
    }

    baseline.push({
      coordinate: baselineSample.coordinate,
      value: waterScoreFromEcoli(baselineSample.ecoliCfu100ml),
    })
    current.push({
      coordinate: currentSample.coordinate,
      value: waterScoreFromEcoli(currentSample.ecoliCfu100ml),
    })
  }

  return { baseline, current }
}

function erosionSamplesByComparisonPeriod(): {
  baseline: Array<{ coordinate: [number, number]; value: number }>
  current: Array<{ coordinate: [number, number]; value: number }>
} {
  const samplesByZone = new Map<string, (typeof EROSION_SAMPLES)>()
  for (const sample of EROSION_SAMPLES) {
    const zoneKey = `${sample.regionId}:${sample.subZone}`
    const existing = samplesByZone.get(zoneKey)
    if (existing) {
      existing.push(sample)
      continue
    }
    samplesByZone.set(zoneKey, [sample])
  }

  const baseline: Array<{ coordinate: [number, number]; value: number }> = []
  const current: Array<{ coordinate: [number, number]; value: number }> = []

  for (const zoneSamples of samplesByZone.values()) {
    const baselineSample = pickClosestYearSample(zoneSamples, BASELINE_COMPARISON_YEAR)
    const currentSample = pickClosestYearSample(zoneSamples, CURRENT_COMPARISON_YEAR)
    if (!baselineSample || !currentSample) {
      continue
    }

    baseline.push({
      coordinate: baselineSample.coordinate,
      value: baselineSample.erosionDistanceM,
    })
    current.push({
      coordinate: currentSample.coordinate,
      value: currentSample.erosionDistanceM,
    })
  }

  return { baseline, current }
}

function interpolateWater(): InterpolationPoint[] {
  const periodSamples = waterSamplesByComparisonPeriod()

  return SHORELINE_CORRIDOR_POINTS.map((coordinate) => {
    const value = idwInterpolate(coordinate, periodSamples.current, { power: 2, maxDistanceKm: 45, minPoints: 2 }) ?? 1.5
    const previousValue = idwInterpolate(coordinate, periodSamples.baseline, { power: 2, maxDistanceKm: 45, minPoints: 2 }) ?? value

    return { value, previousValue }
  })
}

function buildWaterStations(waterInterpolated: InterpolationPoint[]): WaterStationAnalytics[] {
  return SHORELINE_CORRIDOR_POINTS.map((coordinate, index) => {
    const { value, previousValue } = waterInterpolated[index]
    const trendDelta = Number((value - previousValue).toFixed(2))
    const trend = trendFromDelta(trendDelta)

    return {
      id: `corridor-water-${index + 1}`,
      emri: `Stacion interpoluar ${index + 1}`,
      koordinata: coordinate,
      statusi: statusFromScore(value),
      trend,
      trendDelta,
      anomali: trend === 'ulje' && value < 1.8,
    }
  })
}

function midpointCoordinate(coordinates: [number, number][]): [number, number] {
  const middleIndex = Math.floor(coordinates.length / 2)
  return coordinates[middleIndex] ?? coordinates[0]
}

function nearestSubZoneId(regionId: 'durres' | 'lezhe', coordinate: [number, number]): string {
  const region = REGION_CONFIGS.find((item) => item.id === regionId)
  if (!region || region.nenZona.length === 0) {
    return 'unknown'
  }

  const [lat, lng] = coordinate
  const sorted = [...region.nenZona].sort((left, right) => {
    const leftDistance = (lat - left.qendra[0]) ** 2 + (lng - left.qendra[1]) ** 2
    const rightDistance = (lat - right.qendra[0]) ** 2 + (lng - right.qendra[1]) ** 2
    return leftDistance - rightDistance
  })

  return sorted[0].id
}

function segmentRegionId(segmentId: string): 'durres' | 'lezhe' {
  return segmentId.includes(':lezhe:') ? 'lezhe' : 'durres'
}

function buildErosionSegments(): ErosionSegmentAnalytics[] {
  const periodSamples = erosionSamplesByComparisonPeriod()
  const meanCurrent = mean(periodSamples.current.map((sample) => sample.value))
  const meanBaseline = mean(periodSamples.baseline.map((sample) => sample.value))

  return SHORELINE_FEATURES.map((feature, index) => {
    const coordinate = midpointCoordinate(feature.coordinates)
    const currentValue =
      idwInterpolate(coordinate, periodSamples.current, { power: 2, maxDistanceKm: 55, minPoints: 2 }) ?? meanCurrent
    const previousValue =
      idwInterpolate(coordinate, periodSamples.baseline, { power: 2, maxDistanceKm: 55, minPoints: 2 }) ?? meanBaseline

    const roundedCurrent = Number(currentValue.toFixed(2))
    const trendDelta = roundedCurrent - previousValue
    const trend = trendFromDelta(trendDelta)

    return {
      id: `erosion:${feature.regionId}:${feature.observationId}`,
      emri: `${feature.zoneName} (${index + 1})`,
      koordinata: feature.coordinates,
      pershkrimi: 'Segment erozioni i lidhur drejtpërdrejt me vijën reale të bregdetit nga dataset-i i importuar.',
      ndryshimMetra: roundedCurrent,
      trend,
      anomali: roundedCurrent >= 2.6 || trend === 'rritje',
    }
  })
}

function buildRegionAnalytics(stations: WaterStationAnalytics[], segments: ErosionSegmentAnalytics[]): RegionAnalytics[] {
  const segmentToSubZone = new Map<string, string>()
  segments.forEach((segment) => {
    const regionId = segmentRegionId(segment.id)
    const midpoint = midpointCoordinate(segment.koordinata)
    segmentToSubZone.set(segment.id, nearestSubZoneId(regionId, midpoint))
  })

  return REGION_CONFIGS.map((region) => {
    const regionStations = stations.filter((station) => {
      const index = Number(station.id.replace('corridor-water-', '')) - 1
      if (index <= 7) {
        return region.id === 'durres'
      }
      return region.id === 'lezhe'
    })
    const regionSegments = segments.filter((segment) => {
      return segmentRegionId(segment.id) === region.id
    })

    const averageWaterTrend = mean(regionStations.map((station) => station.trendDelta))
    const trendUji = trendFromDelta(averageWaterTrend)
    const avgErosion = Number(mean(regionSegments.map((segment) => segment.ndryshimMetra)).toFixed(2))
    const anomalyCount =
      regionStations.filter((station) => station.anomali).length + regionSegments.filter((segment) => segment.anomali).length

    const nenZonaAnalytics = region.nenZona.map((subZone) => {
      const subZoneSegments = regionSegments.filter((segment) => {
        return segmentToSubZone.get(segment.id) === subZone.id
      })

      const subValue = Number(mean(subZoneSegments.map((segment) => segment.ndryshimMetra)).toFixed(2))
      const subTrend = trendFromDelta(mean(subZoneSegments.map((segment) => (segment.trend === 'rritje' ? 1 : segment.trend === 'ulje' ? -1 : 0))))
      return {
        ...subZone,
        ndryshimMetra: subValue,
        trend: subTrend,
        anomali: subZoneSegments.some((segment) => segment.anomali),
      }
    })

    return {
      ...region,
      trendUji,
      ndryshimErozioniMetra: avgErosion,
      anomali: anomalyCount > 0,
      anomaliCount: anomalyCount,
      statistika: `Mbulim interpolimi përgjatë vijës bregdetare, mesatare erozioni +${avgErosion.toFixed(2)}m`,
      nenZonaAnalytics,
    }
  })
}

export function getInterpolatedTimeAnalytics(_query: TimeAnalyticsQuery): AnalyticsPayload {
  const waterInterpolated = interpolateWater()
  const stacionetUjit = buildWaterStations(waterInterpolated)
  const segmentetErozionit = buildErosionSegments()
  const rajonet = buildRegionAnalytics(stacionetUjit, segmentetErozionit)

  const baselineDate = new Date(Date.UTC(BASELINE_COMPARISON_YEAR, 0, 1, 0, 0, 0, 0))
  const currentDate = new Date(Date.UTC(CURRENT_COMPARISON_YEAR, 11, 31, 23, 59, 59, 999))

  return {
    gjeneruarNe: new Date().toISOString(),
    range: timeRangeFromDates(baselineDate, currentDate),
    rajonet,
    segmentetErozionit,
    stacionetUjit,
    fallback: false,
  }
}
