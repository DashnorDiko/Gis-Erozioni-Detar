import { buildFallbackPayload } from './analyticsAdapter'
import type { AnalyticsPayload, TimeRange } from '../types/gis'

const API_BASE = import.meta.env.VITE_GEOCOAST_API_BASE_URL ?? ''
const API_PATHS = ['/api/analytics/time-window', '/api/analytics']

interface ApiResult {
  data: AnalyticsPayload
  errorMessage?: string
}

function endpointUrl(path: string, range: TimeRange): string {
  const query = new URLSearchParams({
    nga: range.nga,
    deri: range.deri,
  }).toString()

  if (API_BASE) {
    return `${API_BASE}${path}?${query}`
  }
  return `${path}?${query}`
}

function normalizePayload(range: TimeRange, payload: unknown): AnalyticsPayload {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Përgjigje API e pavlefshme.')
  }

  const candidate = payload as Partial<AnalyticsPayload>
  if (!Array.isArray(candidate.rajonet) || !Array.isArray(candidate.segmentetErozionit) || !Array.isArray(candidate.stacionetUjit)) {
    throw new Error('API nuk dërgoi strukturën e pritshme për analytics.')
  }

  return {
    gjeneruarNe: candidate.gjeneruarNe ?? new Date().toISOString(),
    range: candidate.range ?? range,
    rajonet: candidate.rajonet,
    segmentetErozionit: candidate.segmentetErozionit,
    stacionetUjit: candidate.stacionetUjit,
    fallback: false,
  }
}

async function requestFromPath(path: string, range: TimeRange, signal?: AbortSignal): Promise<AnalyticsPayload> {
  const response = await fetch(endpointUrl(path, range), { signal })
  if (!response.ok) {
    throw new Error(`Kërkesa dështoi: ${response.status}`)
  }
  const payload = (await response.json()) as unknown
  return normalizePayload(range, payload)
}

export async function fetchTimeAnalytics(range: TimeRange, signal?: AbortSignal): Promise<ApiResult> {
  let lastError = 'Nuk mund të lexohen të dhënat nga API.'

  for (const path of API_PATHS) {
    try {
      const data = await requestFromPath(path, range, signal)
      return { data }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error
      }
      lastError = error instanceof Error ? error.message : lastError
    }
  }

  return {
    data: buildFallbackPayload(range, 'Po përdoren të dhëna të përkohshme (fallback).'),
    errorMessage: lastError,
  }
}
