import type { Coordinate, RegionConfig, ShorelineFeature, TimeRange, WaterQualityStatus } from '../types/gis'
import waterQualityDatasetJson from '../../data/ingestion/Instat1_20260503-202008.json'
import shorelineDatasetJson from '../../data/ingestion/datset-instat/shoreline-albania-real.json'

export interface WaterQualitySample {
  stationId: string
  stationName: string
  regionId: 'durres' | 'lezhe'
  subZone: string
  coordinate: Coordinate
  observedAt: string
  ecoliCfu100ml: number
}

export interface ErosionSample {
  observationId: string
  regionId: 'durres' | 'lezhe'
  subZone: string
  coordinate: Coordinate
  observedAt: string
  erosionDistanceM: number
}

interface GeoJsonLineFeature {
  properties?: Record<string, unknown>
  geometry?: {
    type?: string
    coordinates?: unknown
  }
}

export const SHORELINE_CORRIDOR_POINTS: Coordinate[] = [
  [41.315, 19.438],
  [41.328, 19.438],
  [41.347, 19.444],
  [41.368, 19.454],
  [41.392, 19.466],
  [41.423, 19.483],
  [41.46, 19.501],
  [41.505, 19.512],
  [41.555, 19.524],
  [41.607, 19.538],
  [41.658, 19.554],
  [41.707, 19.57],
  [41.758, 19.583],
  [41.81, 19.592],
]

export const REGION_CONFIGS: RegionConfig[] = [
  {
    id: 'durres',
    emri: 'Qarku Durrës',
    fokusi: 'Cilësia e ujit dhe erozioni',
    statistika: '',
    qendra: [41.41, 19.48],
    zoom: 10,
    nenZona: [
      { id: 'iliria', emri: 'Iliria', qendra: [41.325, 19.44], zoom: 13 },
      { id: 'shkembi-kavajes', emri: 'Shkëmbi i Kavajës', qendra: [41.355, 19.448], zoom: 13 },
      { id: 'golem', emri: 'Golem', qendra: [41.392, 19.466], zoom: 13 },
      { id: 'lalzi', emri: 'Gjiri i Lalzit', qendra: [41.505, 19.512], zoom: 13 },
    ],
  },
  {
    id: 'lezhe',
    emri: 'Qarku Lezhë',
    fokusi: 'Erozioni dhe cilësia e ujit',
    statistika: '',
    qendra: [41.745, 19.582],
    zoom: 11,
    nenZona: [
      { id: 'shengjin', emri: 'Shëngjin', qendra: [41.81, 19.592], zoom: 13 },
      { id: 'kuna-vain', emri: 'Kuna-Vain', qendra: [41.77, 19.585], zoom: 13 },
      { id: 'tale', emri: 'Tale', qendra: [41.707, 19.57], zoom: 13 },
    ],
  },
]

interface DatasetStationMapping {
  stationId: string
  stationName: string
  datasetLabel: string
  regionId: 'durres' | 'lezhe'
  subZone: string
  coordinate: Coordinate
}

const BASELINE_COMPARISON_YEAR = 2014
const CURRENT_COMPARISON_YEAR = 2024

const DATASET_STATION_MAPPINGS: DatasetStationMapping[] = [
  {
    stationId: 'durres-iliria',
    stationName: 'Plazhi Iliria',
    datasetLabel: 'Durrës: Iliria (near the block)',
    regionId: 'durres',
    subZone: 'iliria',
    coordinate: [41.315, 19.438],
  },
  {
    stationId: 'durres-kavaja',
    stationName: "Shkëmbi i Kavajës",
    datasetLabel: "Durrës: Kavaja's Rock",
    regionId: 'durres',
    subZone: 'shkembi-kavajes',
    coordinate: [41.35, 19.446],
  },
  {
    stationId: 'durres-golem',
    stationName: 'Golem Veri',
    datasetLabel: 'Durrës: Benilva',
    regionId: 'durres',
    subZone: 'golem',
    coordinate: [41.39, 19.466],
  },
  {
    stationId: 'durres-lalzi',
    stationName: 'Gjiri i Lalzit',
    datasetLabel: 'Durrës: Hotel Andi',
    regionId: 'durres',
    subZone: 'lalzi',
    coordinate: [41.505, 19.512],
  },
  {
    stationId: 'lezhe-shengjin',
    stationName: 'Shëngjin Qendër',
    datasetLabel: 'Shëngjin: Hotel Dora',
    regionId: 'lezhe',
    subZone: 'shengjin',
    coordinate: [41.81, 19.592],
  },
  {
    stationId: 'lezhe-kuna-vain',
    stationName: 'Kuna-Vain',
    datasetLabel: 'Shëngjin: Kune',
    regionId: 'lezhe',
    subZone: 'kuna-vain',
    coordinate: [41.77, 19.585],
  },
  {
    stationId: 'lezhe-tale',
    stationName: 'Tale',
    datasetLabel: 'Velipojë: Before the lagoon of Viluni',
    regionId: 'lezhe',
    subZone: 'tale',
    coordinate: [41.707, 19.57],
  },
]

const LEGACY_WATER_SAMPLES: WaterQualitySample[] = [
  { stationId: 'durres-iliria', stationName: 'Plazhi Iliria', regionId: 'durres', subZone: 'iliria', coordinate: [41.315, 19.438], observedAt: '2026-03-15T08:00:00.000Z', ecoliCfu100ml: 360 },
  { stationId: 'durres-iliria', stationName: 'Plazhi Iliria', regionId: 'durres', subZone: 'iliria', coordinate: [41.315, 19.438], observedAt: '2026-04-15T08:00:00.000Z', ecoliCfu100ml: 305 },
  { stationId: 'durres-iliria', stationName: 'Plazhi Iliria', regionId: 'durres', subZone: 'iliria', coordinate: [41.315, 19.438], observedAt: '2026-05-01T08:00:00.000Z', ecoliCfu100ml: 280 },
  { stationId: 'durres-kavaja', stationName: 'Shkëmbi i Kavajës', regionId: 'durres', subZone: 'shkembi-kavajes', coordinate: [41.35, 19.446], observedAt: '2026-03-15T08:10:00.000Z', ecoliCfu100ml: 265 },
  { stationId: 'durres-kavaja', stationName: 'Shkëmbi i Kavajës', regionId: 'durres', subZone: 'shkembi-kavajes', coordinate: [41.35, 19.446], observedAt: '2026-04-15T08:10:00.000Z', ecoliCfu100ml: 230 },
  { stationId: 'durres-kavaja', stationName: 'Shkëmbi i Kavajës', regionId: 'durres', subZone: 'shkembi-kavajes', coordinate: [41.35, 19.446], observedAt: '2026-05-01T08:10:00.000Z', ecoliCfu100ml: 210 },
  { stationId: 'durres-golem', stationName: 'Golem Veri', regionId: 'durres', subZone: 'golem', coordinate: [41.39, 19.466], observedAt: '2026-03-15T08:20:00.000Z', ecoliCfu100ml: 190 },
  { stationId: 'durres-golem', stationName: 'Golem Veri', regionId: 'durres', subZone: 'golem', coordinate: [41.39, 19.466], observedAt: '2026-04-15T08:20:00.000Z', ecoliCfu100ml: 165 },
  { stationId: 'durres-golem', stationName: 'Golem Veri', regionId: 'durres', subZone: 'golem', coordinate: [41.39, 19.466], observedAt: '2026-05-01T08:20:00.000Z', ecoliCfu100ml: 150 },
  { stationId: 'durres-lalzi', stationName: 'Gjiri i Lalzit', regionId: 'durres', subZone: 'lalzi', coordinate: [41.505, 19.512], observedAt: '2026-03-15T08:35:00.000Z', ecoliCfu100ml: 145 },
  { stationId: 'durres-lalzi', stationName: 'Gjiri i Lalzit', regionId: 'durres', subZone: 'lalzi', coordinate: [41.505, 19.512], observedAt: '2026-04-15T08:35:00.000Z', ecoliCfu100ml: 130 },
  { stationId: 'durres-lalzi', stationName: 'Gjiri i Lalzit', regionId: 'durres', subZone: 'lalzi', coordinate: [41.505, 19.512], observedAt: '2026-05-01T08:35:00.000Z', ecoliCfu100ml: 120 },
  { stationId: 'lezhe-shengjin', stationName: 'Shëngjin Qendër', regionId: 'lezhe', subZone: 'shengjin', coordinate: [41.81, 19.592], observedAt: '2026-03-15T09:00:00.000Z', ecoliCfu100ml: 180 },
  { stationId: 'lezhe-shengjin', stationName: 'Shëngjin Qendër', regionId: 'lezhe', subZone: 'shengjin', coordinate: [41.81, 19.592], observedAt: '2026-04-15T09:00:00.000Z', ecoliCfu100ml: 155 },
  { stationId: 'lezhe-shengjin', stationName: 'Shëngjin Qendër', regionId: 'lezhe', subZone: 'shengjin', coordinate: [41.81, 19.592], observedAt: '2026-05-01T09:00:00.000Z', ecoliCfu100ml: 142 },
  { stationId: 'lezhe-kuna-vain', stationName: 'Kuna-Vain', regionId: 'lezhe', subZone: 'kuna-vain', coordinate: [41.77, 19.585], observedAt: '2026-03-15T09:10:00.000Z', ecoliCfu100ml: 220 },
  { stationId: 'lezhe-kuna-vain', stationName: 'Kuna-Vain', regionId: 'lezhe', subZone: 'kuna-vain', coordinate: [41.77, 19.585], observedAt: '2026-04-15T09:10:00.000Z', ecoliCfu100ml: 205 },
  { stationId: 'lezhe-kuna-vain', stationName: 'Kuna-Vain', regionId: 'lezhe', subZone: 'kuna-vain', coordinate: [41.77, 19.585], observedAt: '2026-05-01T09:10:00.000Z', ecoliCfu100ml: 180 },
  { stationId: 'lezhe-tale', stationName: 'Tale', regionId: 'lezhe', subZone: 'tale', coordinate: [41.707, 19.57], observedAt: '2026-03-15T09:20:00.000Z', ecoliCfu100ml: 250 },
  { stationId: 'lezhe-tale', stationName: 'Tale', regionId: 'lezhe', subZone: 'tale', coordinate: [41.707, 19.57], observedAt: '2026-04-15T09:20:00.000Z', ecoliCfu100ml: 230 },
  { stationId: 'lezhe-tale', stationName: 'Tale', regionId: 'lezhe', subZone: 'tale', coordinate: [41.707, 19.57], observedAt: '2026-05-01T09:20:00.000Z', ecoliCfu100ml: 205 },
]

function buildLegacyComparisonWaterSamples(samples: WaterQualitySample[]): WaterQualitySample[] {
  const samplesByStation = new Map<string, WaterQualitySample[]>()
  for (const sample of samples) {
    const existing = samplesByStation.get(sample.stationId)
    if (existing) {
      existing.push(sample)
      continue
    }
    samplesByStation.set(sample.stationId, [sample])
  }

  const comparisonSamples: WaterQualitySample[] = []
  for (const stationSamples of samplesByStation.values()) {
    const sorted = [...stationSamples].sort(
      (left, right) => new Date(left.observedAt).getTime() - new Date(right.observedAt).getTime(),
    )
    const baselineSource = sorted[0]
    const currentSource = sorted[sorted.length - 1]
    const baselineObservedAt = new Date(Date.UTC(BASELINE_COMPARISON_YEAR, 6, 15, 8, 0, 0, 0)).toISOString()
    const currentObservedAt = new Date(Date.UTC(CURRENT_COMPARISON_YEAR, 6, 15, 8, 0, 0, 0)).toISOString()
    comparisonSamples.push(
      {
        ...baselineSource,
        observedAt: baselineObservedAt,
      },
      {
        ...currentSource,
        observedAt: currentObservedAt,
      },
    )
  }

  return comparisonSamples
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (value === null || typeof value !== 'object') {
    return undefined
  }
  return value as Record<string, unknown>
}

function parseYearEntries(yearLabels: Record<string, unknown>, yearIndexes: Record<string, unknown>): Array<{ year: number; index: number }> {
  const years: Array<{ year: number; index: number }> = []
  for (const [yearKey, rawIndex] of Object.entries(yearIndexes)) {
    const label = yearLabels[yearKey]
    if (typeof label !== 'string' || typeof rawIndex !== 'number') {
      continue
    }
    const parsedYear = Number(label)
    if (!Number.isInteger(parsedYear)) {
      continue
    }
    years.push({ year: parsedYear, index: rawIndex })
  }

  return years.sort((a, b) => a.index - b.index)
}

function pickYearEntry(
  entries: Array<{ year: number; index: number }>,
  targetYear: number,
): { year: number; index: number } | undefined {
  const exact = entries.find((entry) => entry.year === targetYear)
  if (exact) {
    return exact
  }

  return entries.reduce<{ year: number; index: number } | undefined>((closest, candidate) => {
    if (!closest) {
      return candidate
    }
    const candidateDistance = Math.abs(candidate.year - targetYear)
    const closestDistance = Math.abs(closest.year - targetYear)
    if (candidateDistance < closestDistance) {
      return candidate
    }
    if (candidateDistance === closestDistance && candidate.year < closest.year) {
      return candidate
    }
    return closest
  }, undefined)
}

function pickComparisonYears(parsedYears: Array<{ year: number; index: number }>): Array<{ targetYear: number; sourceYear: number; sourceIndex: number }> {
  const baselineYear = pickYearEntry(parsedYears, BASELINE_COMPARISON_YEAR)
  const currentYear = pickYearEntry(parsedYears, CURRENT_COMPARISON_YEAR)
  if (!baselineYear || !currentYear) {
    return []
  }

  return [
    {
      targetYear: BASELINE_COMPARISON_YEAR,
      sourceYear: baselineYear.year,
      sourceIndex: baselineYear.index,
    },
    {
      targetYear: CURRENT_COMPARISON_YEAR,
      sourceYear: currentYear.year,
      sourceIndex: currentYear.index,
    },
  ]
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function loadWaterSamplesFromDataset(): WaterQualitySample[] | undefined {
  try {
    const root = asRecord(waterQualityDatasetJson)
    const dataset = asRecord(root?.dataset)
    const dimension = asRecord(dataset?.dimension)
    const size = dataset?.size
    const values = dataset?.value

    if (!Array.isArray(size) || size.length !== 3 || !Array.isArray(values)) {
      return undefined
    }

    const beachesDimension = asRecord(dimension?.Plazh)
    const beachesCategory = asRecord(beachesDimension?.category)
    const beachesIndexes = asRecord(beachesCategory?.index)
    const beachesLabels = asRecord(beachesCategory?.label)

    const contentsDimension = asRecord(dimension?.ContentsCode)
    const contentsCategory = asRecord(contentsDimension?.category)
    const contentIndexes = asRecord(contentsCategory?.index)

    const yearsDimension = asRecord(dimension?.Year)
    const yearsCategory = asRecord(yearsDimension?.category)
    const yearIndexes = asRecord(yearsCategory?.index)
    const yearLabels = asRecord(yearsCategory?.label)

    if (!beachesIndexes || !beachesLabels || !contentIndexes || !yearIndexes || !yearLabels) {
      return undefined
    }

    const fcIndex = contentIndexes.Instat1
    const ieIndex = contentIndexes.Instat2
    if (typeof fcIndex !== 'number' || typeof ieIndex !== 'number') {
      return undefined
    }

    const parsedYears = parseYearEntries(yearLabels, yearIndexes)
    if (parsedYears.length === 0) {
      return undefined
    }
    const comparisonYears = pickComparisonYears(parsedYears)
    if (comparisonYears.length !== 2) {
      return undefined
    }

    const beachCount = size[0]
    const contentCount = size[1]
    const yearCount = size[2]
    if (![beachCount, contentCount, yearCount].every((item) => typeof item === 'number' && item > 0)) {
      return undefined
    }

    const samples: WaterQualitySample[] = []
    for (const [stationIndex, mapping] of DATASET_STATION_MAPPINGS.entries()) {
      const beachCode = Object.entries(beachesLabels).find(([, label]) => label === mapping.datasetLabel)?.[0]
      const beachIndex = beachCode ? beachesIndexes[beachCode] : undefined
      if (typeof beachIndex !== 'number') {
        continue
      }

      for (const comparisonYear of comparisonYears) {
        const fcValueIndex = beachIndex * contentCount * yearCount + fcIndex * yearCount + comparisonYear.sourceIndex
        const ieValueIndex = beachIndex * contentCount * yearCount + ieIndex * yearCount + comparisonYear.sourceIndex
        const fcValue = values[fcValueIndex]
        const ieValue = values[ieValueIndex]
        if (!isFiniteNumber(fcValue) || !isFiniteNumber(ieValue)) {
          continue
        }

        const ecoliCfu100ml = Math.max(fcValue, ieValue)
        const observedAt = new Date(Date.UTC(comparisonYear.targetYear, 6, 15, 8, stationIndex)).toISOString()
        samples.push({
          stationId: mapping.stationId,
          stationName: mapping.stationName,
          regionId: mapping.regionId,
          subZone: mapping.subZone,
          coordinate: mapping.coordinate,
          observedAt,
          ecoliCfu100ml,
        })
      }
    }

    if (samples.length < DATASET_STATION_MAPPINGS.length * comparisonYears.length) {
      return undefined
    }

    return samples.sort((left, right) => {
      const leftTime = new Date(left.observedAt).getTime()
      const rightTime = new Date(right.observedAt).getTime()
      if (leftTime !== rightTime) {
        return leftTime - rightTime
      }
      return left.stationId.localeCompare(right.stationId)
    })
  } catch {
    return undefined
  }
}

export const WATER_SAMPLES: WaterQualitySample[] = loadWaterSamplesFromDataset() ?? buildLegacyComparisonWaterSamples(LEGACY_WATER_SAMPLES)

export const EROSION_SAMPLES: ErosionSample[] = [
  { observationId: 'ero-iliria-2014', regionId: 'durres', subZone: 'iliria', coordinate: [41.325, 19.44], observedAt: '2014-07-15T10:00:00.000Z', erosionDistanceM: 1.9 },
  { observationId: 'ero-iliria-2024', regionId: 'durres', subZone: 'iliria', coordinate: [41.325, 19.44], observedAt: '2024-07-15T10:00:00.000Z', erosionDistanceM: 2.25 },
  { observationId: 'ero-kavaja-2014', regionId: 'durres', subZone: 'shkembi-kavajes', coordinate: [41.355, 19.448], observedAt: '2014-07-15T10:10:00.000Z', erosionDistanceM: 1.6 },
  { observationId: 'ero-kavaja-2024', regionId: 'durres', subZone: 'shkembi-kavajes', coordinate: [41.355, 19.448], observedAt: '2024-07-15T10:10:00.000Z', erosionDistanceM: 1.95 },
  { observationId: 'ero-golem-2014', regionId: 'durres', subZone: 'golem', coordinate: [41.395, 19.466], observedAt: '2014-07-15T10:20:00.000Z', erosionDistanceM: 1.3 },
  { observationId: 'ero-golem-2024', regionId: 'durres', subZone: 'golem', coordinate: [41.395, 19.466], observedAt: '2024-07-15T10:20:00.000Z', erosionDistanceM: 1.6 },
  { observationId: 'ero-lalzi-2014', regionId: 'durres', subZone: 'lalzi', coordinate: [41.505, 19.512], observedAt: '2014-07-15T10:30:00.000Z', erosionDistanceM: 1.45 },
  { observationId: 'ero-lalzi-2024', regionId: 'durres', subZone: 'lalzi', coordinate: [41.505, 19.512], observedAt: '2024-07-15T10:30:00.000Z', erosionDistanceM: 1.8 },
  { observationId: 'ero-shengjin-2014', regionId: 'lezhe', subZone: 'shengjin', coordinate: [41.81, 19.592], observedAt: '2014-07-15T11:00:00.000Z', erosionDistanceM: 2.15 },
  { observationId: 'ero-shengjin-2024', regionId: 'lezhe', subZone: 'shengjin', coordinate: [41.81, 19.592], observedAt: '2024-07-15T11:00:00.000Z', erosionDistanceM: 2.5 },
  { observationId: 'ero-kuna-vain-2014', regionId: 'lezhe', subZone: 'kuna-vain', coordinate: [41.77, 19.585], observedAt: '2014-07-15T11:10:00.000Z', erosionDistanceM: 2.35 },
  { observationId: 'ero-kuna-vain-2024', regionId: 'lezhe', subZone: 'kuna-vain', coordinate: [41.77, 19.585], observedAt: '2024-07-15T11:10:00.000Z', erosionDistanceM: 2.85 },
  { observationId: 'ero-tale-2014', regionId: 'lezhe', subZone: 'tale', coordinate: [41.707, 19.57], observedAt: '2014-07-15T11:20:00.000Z', erosionDistanceM: 2.0 },
  { observationId: 'ero-tale-2024', regionId: 'lezhe', subZone: 'tale', coordinate: [41.707, 19.57], observedAt: '2024-07-15T11:20:00.000Z', erosionDistanceM: 2.45 },
]

function coordinatesFromGeoJson(raw: unknown): Coordinate[] {
  if (!Array.isArray(raw)) {
    return []
  }

  if (raw.length === 0) {
    return []
  }

  const first = raw[0]
  if (Array.isArray(first) && typeof first[0] === 'number') {
    return (raw as number[][])
      .filter((point) => point.length >= 2 && Number.isFinite(point[0]) && Number.isFinite(point[1]))
      .map(([lng, lat]) => [lat, lng])
  }

  if (Array.isArray(first) && Array.isArray(first[0])) {
    const firstLine = first as number[][]
    return firstLine
      .filter((point) => point.length >= 2 && Number.isFinite(point[0]) && Number.isFinite(point[1]))
      .map(([lng, lat]) => [lat, lng])
  }

  return []
}

function regionFromCoordinates(points: Coordinate[]): 'durres' | 'lezhe' {
  if (points.length === 0) {
    return 'durres'
  }

  const avgLat = points.reduce((sum, [lat]) => sum + lat, 0) / points.length
  return avgLat >= 41.5 ? 'lezhe' : 'durres'
}

function toIsoDate(value: unknown): string {
  if (typeof value !== 'string') {
    return '2026-05-04'
  }

  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    return '2026-05-04'
  }

  return parsed.toISOString().slice(0, 10)
}

function loadShorelineFeaturesFromDataset(): ShorelineFeature[] {
  if (!shorelineDatasetJson || typeof shorelineDatasetJson !== 'object') {
    return []
  }

  const root = shorelineDatasetJson as { type?: unknown; features?: unknown }
  if (root.type !== 'FeatureCollection' || !Array.isArray(root.features)) {
    return []
  }

  const features: ShorelineFeature[] = []
  root.features.forEach((featureUnknown, index) => {
    const feature = featureUnknown as GeoJsonLineFeature
    const geometryType = feature.geometry?.type
    if (geometryType !== 'LineString' && geometryType !== 'MultiLineString') {
      return
    }

    const coordinates = coordinatesFromGeoJson(feature.geometry?.coordinates)
    if (coordinates.length < 2) {
      return
    }

    const properties = feature.properties ?? {}
    const observationId = typeof properties.observationId === 'string' ? properties.observationId : `SH-ALB-${index + 1}`
    const zoneName = typeof properties.zoneName === 'string' ? properties.zoneName : 'Albania Coastline'
    const observedAt = toIsoDate(properties.observedAt)

    features.push({
      observationId,
      zoneName,
      observedAt,
      regionId: regionFromCoordinates(coordinates),
      coordinates,
    })
  })

  return features
}

export const SHORELINE_FEATURES: ShorelineFeature[] = loadShorelineFeaturesFromDataset()

export function timeRangeFromDates(nga: Date, deri: Date): TimeRange {
  return {
    nga: nga.toISOString(),
    deri: deri.toISOString(),
    preset: 'custom',
  }
}

export function statusFromEcoli(ecoliCfu100ml: number): WaterQualityStatus {
  if (ecoliCfu100ml <= 100) {
    return 'Shkëlqyer'
  }
  if (ecoliCfu100ml <= 250) {
    return 'Mjaftueshëm'
  }
  return 'Dobët'
}

export function waterScoreFromEcoli(ecoliCfu100ml: number): number {
  if (ecoliCfu100ml <= 100) {
    return 3
  }
  if (ecoliCfu100ml >= 300) {
    return 1
  }

  if (ecoliCfu100ml <= 200) {
    return 3 - (ecoliCfu100ml - 100) / 100
  }

  return 2 - (ecoliCfu100ml - 200) / 100
}

export function statusFromScore(score: number): WaterQualityStatus {
  if (score >= 2.5) {
    return 'Shkëlqyer'
  }
  if (score >= 1.6) {
    return 'Mjaftueshëm'
  }
  return 'Dobët'
}
