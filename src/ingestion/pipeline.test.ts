import { describe, expect, it } from 'vitest'
import { ingestShorelineDataset, ingestWaterQualityDataset } from './pipeline'

describe('ingestWaterQualityDataset', () => {
  it('keeps only valid rows and marks invalid/duplicate rows', () => {
    const csv = [
      'station_id,station_name,observed_at,latitude,longitude,ph,dissolved_oxygen,turbidity,nitrate',
      'ST-01,Shengjin North,2026-04-20,41.81,19.59,8.1,6.2,3.1,2.4',
      'ST-02,Kuna Vain,not-a-date,41.77,19.57,7.9,5.8,4.5,1.7',
      'ST-01,Shengjin North,2026-04-20,41.81,19.59,8.1,6.2,3.1,2.4',
    ].join('\n')

    const { result, report } = ingestWaterQualityDataset('water.csv', 'hash', csv)

    expect(result.cleanRows).toHaveLength(1)
    expect(result.rejectedRows).toHaveLength(2)
    expect(report.reasonCodeCounts.INVALID_DATE_FORMAT).toBe(1)
    expect((report.reasonCodeCounts.DUPLICATE_ROW ?? 0) + (report.reasonCodeCounts.DUPLICATE_ENTITY ?? 0)).toBeGreaterThan(0)
  })
})

describe('ingestShorelineDataset', () => {
  it('validates shoreline rows and coordinate bounds', () => {
    const payload = JSON.stringify([
      {
        observationId: 'OBS-001',
        zoneName: 'Kuna-Vain',
        observedAt: '2026-04-10',
        coordinates: [
          [41.78, 19.55],
          [41.77, 19.56],
        ],
      },
      {
        observationId: 'OBS-002',
        zoneName: 'Tale',
        observedAt: '2026-04-11',
        coordinates: [
          [95, 19.58],
          [41.7, 19.59],
        ],
      },
    ])

    const { result, report } = ingestShorelineDataset('shoreline.json', 'hash', payload)

    expect(result.cleanRows).toHaveLength(1)
    expect(result.rejectedRows).toHaveLength(1)
    expect(report.reasonCodeCounts.INVALID_COORDINATE_BOUNDS).toBe(1)
  })
})
