import { describe, expect, it } from 'vitest'
import { ApiHttpError } from './errors'
import { EROSION_SAMPLES, SHORELINE_CORRIDOR_POINTS, WATER_SAMPLES } from './realDataset'
import { getMetrics, getShoreline, getStations, getTimeAnalytics, getWaterMeasurements } from './service'

describe('getStations', () => {
  it('returns seeded station list', () => {
    const stations = getStations()
    expect(stations.length).toBeGreaterThan(0)
    expect(stations[0]).toHaveProperty('id')
    expect(stations[0]).toHaveProperty('measuredAt')
  })
})

describe('getWaterMeasurements', () => {
  it('filters by date and paginates', () => {
    const result = getWaterMeasurements({
      from: new Date('2024-01-01T00:00:00.000Z'),
      to: new Date('2024-12-31T23:59:59.999Z'),
      limit: 2,
      offset: 0,
    })

    expect(result.data.length).toBe(2)
    expect(result.total).toBeGreaterThan(2)
    expect(result.hasMore).toBe(true)
  })

  it('rejects unknown station ids', () => {
    expect(() =>
      getWaterMeasurements({
        from: new Date('2024-01-01T00:00:00.000Z'),
        to: new Date('2024-12-31T23:59:59.999Z'),
        stationId: 'unknown-station',
        limit: 10,
        offset: 0,
      }),
    ).toThrow(ApiHttpError)
  })
})

describe('getShoreline', () => {
  it('filters by region', () => {
    const result = getShoreline({
      from: new Date('2018-01-01T00:00:00.000Z'),
      to: new Date('2018-12-31T23:59:59.999Z'),
      region: 'lezhe',
      limit: 50,
      offset: 0,
    })

    expect(result.data.length).toBeGreaterThan(0)
    expect(result.data.every((item) => item.region === 'lezhe')).toBe(true)
  })
})

describe('getMetrics', () => {
  it('returns typed metrics payload', () => {
    const result = getMetrics({
      from: new Date('2024-01-01T00:00:00.000Z'),
      to: new Date('2024-12-31T23:59:59.999Z'),
      region: 'durres',
    })

    expect(result.region).toBe('durres')
    expect(result.measurementsCount).toBeGreaterThan(0)
    expect(result.from).toMatch(/Z$/)
    expect(result.to).toMatch(/Z$/)
  })
})

describe('getTimeAnalytics', () => {
  it('hydrates water samples into 2014/2024 comparison years', () => {
    const years = new Set(WATER_SAMPLES.map((sample) => new Date(sample.observedAt).getUTCFullYear()))
    expect(years).toEqual(new Set([2014, 2024]))
    expect(WATER_SAMPLES.length).toBe(14)
    expect(new Set(WATER_SAMPLES.map((sample) => sample.stationId)).size).toBe(7)
  })

  it('keeps erosion fallback as two-year baseline/current pairs', () => {
    const years = new Set(EROSION_SAMPLES.map((sample) => new Date(sample.observedAt).getUTCFullYear()))
    expect(years).toEqual(new Set([2014, 2024]))
    expect(new Set(EROSION_SAMPLES.map((sample) => `${sample.regionId}:${sample.subZone}`)).size).toBe(7)
    expect(EROSION_SAMPLES.length).toBe(14)
  })

  it('returns interpolated shoreline-wide analytics payload', () => {
    const result = getTimeAnalytics(new Date('2026-04-01T00:00:00.000Z'), new Date('2026-05-03T23:59:59.999Z'))

    expect(result.fallback).toBe(false)
    expect(result.range.nga.startsWith('2014-')).toBe(true)
    expect(result.range.deri.startsWith('2024-')).toBe(true)
    expect(result.stacionetUjit.length).toBe(SHORELINE_CORRIDOR_POINTS.length)
    expect(result.segmentetErozionit.length).toBe(SHORELINE_CORRIDOR_POINTS.length - 1)
    expect(result.rajonet.map((region) => region.id)).toEqual(expect.arrayContaining(['durres', 'lezhe']))
  })

  it('builds interpolated stations and segments from corridor coordinates', () => {
    const result = getTimeAnalytics(new Date('2026-04-01T00:00:00.000Z'), new Date('2026-05-03T23:59:59.999Z'))

    expect(result.stacionetUjit.map((station) => station.koordinata)).toEqual(SHORELINE_CORRIDOR_POINTS)
    expect(result.segmentetErozionit.map((segment) => segment.koordinata)).toEqual(
      SHORELINE_CORRIDOR_POINTS.slice(0, -1).map((start, index) => [start, SHORELINE_CORRIDOR_POINTS[index + 1]]),
    )
  })
})
