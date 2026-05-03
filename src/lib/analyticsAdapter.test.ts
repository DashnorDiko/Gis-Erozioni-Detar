import { describe, expect, it } from 'vitest'
import { buildFallbackPayload } from './analyticsAdapter'

describe('analyticsAdapter fallback', () => {
  it('gjeneron payload me strukturë të plotë analytics', () => {
    const payload = buildFallbackPayload({
      nga: '2026-03-01',
      deri: '2026-04-01',
      preset: '30d',
    })

    expect(payload.fallback).toBe(true)
    expect(payload.rajonet.length).toBeGreaterThan(0)
    expect(payload.segmentetErozionit.length).toBeGreaterThan(0)
    expect(payload.stacionetUjit.length).toBeGreaterThan(0)
  })

  it('mban trend valid për stacionet e ujit', () => {
    const payload = buildFallbackPayload({
      nga: '2026-01-01',
      deri: '2026-04-01',
      preset: '90d',
    })

    const validTrends = new Set(['rritje', 'ulje', 'stabile'])
    expect(payload.stacionetUjit.every((item) => validTrends.has(item.trend))).toBe(true)
  })
})
