import { describe, expect, it } from 'vitest'
import { normalizeRange, rangeFromPreset } from './timeFilter'

describe('timeFilter helpers', () => {
  it('kthen interval për preset 30d', () => {
    const range = rangeFromPreset('30d', new Date('2026-04-01T00:00:00.000Z'))
    expect(range.deri).toBe('2026-04-01')
    expect(range.nga).toBe('2026-03-02')
  })

  it('normalizon intervalin kur datat janë të kthyera mbrapsht', () => {
    const normalized = normalizeRange({
      nga: '2026-04-20',
      deri: '2026-04-01',
      preset: 'custom',
    })

    expect(normalized.nga).toBe('2026-04-01')
    expect(normalized.deri).toBe('2026-04-20')
  })
})
