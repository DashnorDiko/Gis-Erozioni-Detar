import { describe, expect, it } from 'vitest'
import { ApiHttpError } from './errors'
import { getMetrics, getShoreline, getStations, getWaterMeasurements } from './service'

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
