import { describe, expect, it } from 'vitest'
import { ApiHttpError } from './errors'
import { parseMetricsQuery, parseShorelineQuery, parseTimeAnalyticsQuery, parseWaterMeasurementQuery } from './query'

describe('parseWaterMeasurementQuery', () => {
  it('parses explicit filters', () => {
    const search = new URLSearchParams({
      from: '2026-04-20T00:00:00.000Z',
      to: '2026-04-21T23:59:59.999Z',
      stationId: 'AL-DUR-ILIRIA-001',
      bbox: '19.40,41.20,19.60,41.60',
      limit: '50',
      offset: '10',
    })

    const result = parseWaterMeasurementQuery(search)

    expect(result.from.toISOString()).toBe('2026-04-20T00:00:00.000Z')
    expect(result.to.toISOString()).toBe('2026-04-21T23:59:59.999Z')
    expect(result.stationId).toBe('AL-DUR-ILIRIA-001')
    expect(result.bbox).toEqual([19.4, 41.2, 19.6, 41.6])
    expect(result.limit).toBe(50)
    expect(result.offset).toBe(10)
  })

  it('rejects invalid bbox', () => {
    const search = new URLSearchParams({ bbox: 'bad-input' })

    expect(() => parseWaterMeasurementQuery(search)).toThrow(ApiHttpError)
  })
})

describe('parseShorelineQuery', () => {
  it('sets defaults for pagination', () => {
    const result = parseShorelineQuery(new URLSearchParams())
    expect(result.limit).toBe(100)
    expect(result.offset).toBe(0)
    expect(result.from <= result.to).toBe(true)
  })

  it('rejects invalid date range', () => {
    const search = new URLSearchParams({
      from: '2026-04-22T00:00:00.000Z',
      to: '2026-04-21T00:00:00.000Z',
    })

    expect(() => parseShorelineQuery(search)).toThrow(ApiHttpError)
  })
})

describe('parseMetricsQuery', () => {
  it('supports optional region', () => {
    const result = parseMetricsQuery(new URLSearchParams({ region: 'durres' }))
    expect(result.region).toBe('durres')
  })
})

describe('parseTimeAnalyticsQuery', () => {
  it('parses nga/deri params', () => {
    const result = parseTimeAnalyticsQuery(
      new URLSearchParams({
        nga: '2026-04-01T00:00:00.000Z',
        deri: '2026-05-01T00:00:00.000Z',
      }),
    )
    expect(result.nga.toISOString()).toBe('2026-04-01T00:00:00.000Z')
    expect(result.deri.toISOString()).toBe('2026-05-01T00:00:00.000Z')
  })

  it('rejects missing range params', () => {
    expect(() => parseTimeAnalyticsQuery(new URLSearchParams())).toThrow(ApiHttpError)
  })
})
