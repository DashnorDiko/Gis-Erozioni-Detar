import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { fetchTimeAnalytics } from '../lib/analyticsApi'
import { normalizeRange } from '../lib/timeFilter'
import type { AnalyticsPayload, TimeRange } from '../types/gis'

interface UseTimeAnalyticsState {
  data: AnalyticsPayload
  isLoading: boolean
  isRefreshing: boolean
  error: string | null
  refetch: () => void
}

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebounced(value), delayMs)
    return () => window.clearTimeout(timeout)
  }, [delayMs, value])

  return debounced
}

function createEmptyPayload(range: TimeRange): AnalyticsPayload {
  return {
    gjeneruarNe: new Date().toISOString(),
    range,
    rajonet: [],
    segmentetErozionit: [],
    stacionetUjit: [],
    fallback: false,
  }
}

export function useTimeAnalytics(rangeInput: TimeRange): UseTimeAnalyticsState {
  const range = useMemo(() => normalizeRange(rangeInput), [rangeInput])
  const debouncedRange = useDebouncedValue(range, 350)
  const [data, setData] = useState<AnalyticsPayload>(() => createEmptyPayload(range))
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshNonce, setRefreshNonce] = useState(0)
  const hasLoadedRef = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    if (hasLoadedRef.current) {
      setIsRefreshing(true)
    }

    void (async () => {
      try {
        const result = await fetchTimeAnalytics(debouncedRange, controller.signal)
        setData(result.data)
        setError(null)
      } catch (fetchError) {
        if (fetchError instanceof DOMException && fetchError.name === 'AbortError') {
          return
        }
        const message =
          fetchError instanceof Error ? fetchError.message : 'Nuk u arrit të përditësohen të dhënat.'
        setError(message)
      } finally {
        hasLoadedRef.current = true
        setIsLoading(false)
        setIsRefreshing(false)
      }
    })()

    return () => controller.abort()
  }, [debouncedRange, refreshNonce])

  const refetch = useCallback(() => {
    setRefreshNonce((current) => current + 1)
  }, [])

  return { data, isLoading, isRefreshing, error, refetch }
}
