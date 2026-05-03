import { segmentetErozionit, stacionetUjit } from '../data/mockGeoData'
import type {
  RegionMetricsDto,
  ShorelineSnapshotDto,
  StationDto,
  WaterMeasurementDto,
} from './contracts'

const seedDates = [
  '2024-01-15T09:00:00.000Z',
  '2024-03-15T09:00:00.000Z',
  '2024-06-15T09:00:00.000Z',
  '2024-09-15T09:00:00.000Z',
  '2024-12-15T09:00:00.000Z',
]

const seedValuesByStatus = {
  Shkëlqyer: 25,
  Mjaftueshëm: 115,
  Dobët: 290,
} as const

export const STATIONS: StationDto[] = stacionetUjit.map((station, index) => ({
  id: station.id,
  name: station.emri,
  emri: station.emri,
  coordinates: station.koordinata,
  status: station.statusi,
  statusi: station.statusi,
  measuredAt: seedDates[Math.min(index, seedDates.length - 1)],
}))

export const WATER_MEASUREMENTS: WaterMeasurementDto[] = stacionetUjit.flatMap((station, stationIndex) =>
  seedDates.map((isoDate, dateIndex) => ({
    id: `${station.id}-${dateIndex + 1}`,
    stationId: station.id,
    measuredAt: isoDate,
    status: station.statusi,
    value: seedValuesByStatus[station.statusi] + stationIndex * 3 + dateIndex,
    unit: 'cfu/100ml',
    coordinates: station.koordinata,
  })),
)

export const SHORELINE_SNAPSHOTS: ShorelineSnapshotDto[] = [
  {
    id: 'lezhe-2018-kuna-vain',
    region: 'lezhe',
    recordedAt: '2018-06-01T00:00:00.000Z',
    baselineYear: 2018,
    points: segmentetErozionit[0].koordinata.map(([lat, lng]) => ({ lat, lng })),
  },
  {
    id: 'lezhe-2018-tale',
    region: 'lezhe',
    recordedAt: '2018-06-01T00:00:00.000Z',
    baselineYear: 2018,
    points: segmentetErozionit[1].koordinata.map(([lat, lng]) => ({ lat, lng })),
  },
  {
    id: 'durres-2024-reference',
    region: 'durres',
    recordedAt: '2024-06-01T00:00:00.000Z',
    baselineYear: 2024,
    points: [
      { lat: 41.325, lng: 19.44 },
      { lat: 41.315, lng: 19.45 },
      { lat: 41.3, lng: 19.47 },
      { lat: 41.28, lng: 19.49 },
    ],
  },
]

export const REGIONS = new Set(SHORELINE_SNAPSHOTS.map((snapshot) => snapshot.region))

export function buildMetrics(
  region: string,
  fromIso: string,
  toIso: string,
  measurements: WaterMeasurementDto[],
  shorelineSnapshots: ShorelineSnapshotDto[],
): RegionMetricsDto {
  const statusBreakdown = {
    Shkëlqyer: 0,
    Mjaftueshëm: 0,
    Dobët: 0,
  }

  for (const measurement of measurements) {
    statusBreakdown[measurement.status] += 1
  }

  const stationIds = new Set(measurements.map((measurement) => measurement.stationId))

  return {
    region,
    from: fromIso,
    to: toIso,
    stationsObserved: stationIds.size,
    measurementsCount: measurements.length,
    statusBreakdown,
    shorelineSnapshots: shorelineSnapshots.length,
  }
}
