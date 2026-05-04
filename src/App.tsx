import { useMemo, useState } from 'react'
import { useTimeAnalytics } from './hooks/useTimeAnalytics'
import { rangeFromPreset } from './lib/timeFilter'
import { Navbar } from './components/layout/Navbar'
import { Sidebar } from './components/layout/Sidebar'
import { MapView } from './components/map/MapView'
import { createFocusRequest } from './lib/mapFocus'
import { SHORELINE_FEATURES } from './api/realDataset'
import type {
  AdvancedAnalyticsFilters,
  FocusRequest,
  FocusTarget,
  ShorelineFilter,
  TimeRange,
} from './types/gis'

function App() {
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null)
  const [timeRange, setTimeRange] = useState<TimeRange>(() => rangeFromPreset('30d'))
  const [shorelineFilter, setShorelineFilter] = useState<ShorelineFilter>({
    regionId: 'all',
    observationId: 'all',
  })
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedAnalyticsFilters>({
    waterStatus: 'all',
    waterTrend: 'all',
    erosionTrend: 'all',
    anomaliesOnly: false,
    erosionMin: 0,
    erosionMax: 10,
  })
  const { data, isLoading, isRefreshing, error, refetch } = useTimeAnalytics(timeRange)

  const erosionBounds = useMemo(() => {
    if (data.segmentetErozionit.length === 0) {
      return { min: 0, max: 10 }
    }
    const values = data.segmentetErozionit.map((segment) => segment.ndryshimMetra)
    const min = Math.floor(Math.min(...values))
    const max = Math.ceil(Math.max(...values))
    return { min, max: Math.max(max, min + 1) }
  }, [data.segmentetErozionit])

  const filteredWaterStations = useMemo(() => {
    return data.stacionetUjit.filter((station) => {
      if (advancedFilters.waterStatus !== 'all' && station.statusi !== advancedFilters.waterStatus) {
        return false
      }
      if (advancedFilters.waterTrend !== 'all' && station.trend !== advancedFilters.waterTrend) {
        return false
      }
      if (advancedFilters.anomaliesOnly && !station.anomali) {
        return false
      }
      return true
    })
  }, [advancedFilters, data.stacionetUjit])

  const filteredErosionSegments = useMemo(() => {
    const minValue = Math.min(advancedFilters.erosionMin, advancedFilters.erosionMax)
    const maxValue = Math.max(advancedFilters.erosionMin, advancedFilters.erosionMax)

    return data.segmentetErozionit.filter((segment) => {
      if (advancedFilters.erosionTrend !== 'all' && segment.trend !== advancedFilters.erosionTrend) {
        return false
      }
      if (advancedFilters.anomaliesOnly && !segment.anomali) {
        return false
      }
      if (segment.ndryshimMetra < minValue || segment.ndryshimMetra > maxValue) {
        return false
      }
      return true
    })
  }, [advancedFilters, data.segmentetErozionit])

  const filteredShorelineFeatures = useMemo(() => {
    const allowedObservationIds = new Set(
      filteredErosionSegments.map((segment) => {
        const parts = segment.id.split(':')
        return parts[parts.length - 1]
      }),
    )

    return SHORELINE_FEATURES.filter((feature) => {
      if (shorelineFilter.regionId !== 'all' && feature.regionId !== shorelineFilter.regionId) {
        return false
      }
      if (shorelineFilter.observationId !== 'all' && feature.observationId !== shorelineFilter.observationId) {
        return false
      }
      if (!allowedObservationIds.has(feature.observationId)) {
        return false
      }
      return true
    })
  }, [filteredErosionSegments, shorelineFilter])

  const handleFocus = (target: FocusTarget) => {
    setFocusRequest((current) => createFocusRequest(target, current?.id ?? 0))
  }

  return (
    <main className="flex h-screen flex-col bg-[radial-gradient(circle_at_top,_#0f172a_0%,_#020617_55%)] text-slate-100">
      <Navbar timeRange={timeRange} loading={isLoading || isRefreshing} onTimeRangeChange={setTimeRange} />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          range={data.range}
          rajonet={data.rajonet}
          waterStations={data.stacionetUjit}
          erosionSegments={data.segmentetErozionit}
          shorelineFeatures={SHORELINE_FEATURES}
          shorelineFilter={shorelineFilter}
          onShorelineFilterChange={setShorelineFilter}
          advancedFilters={advancedFilters}
          erosionBounds={erosionBounds}
          onAdvancedFiltersChange={setAdvancedFilters}
          onRegionSelect={handleFocus}
          onSubZoneSelect={handleFocus}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          error={error}
          onRetry={refetch}
        />
        <MapView
          focusRequest={focusRequest}
          segmentetErozionit={filteredErosionSegments}
          stacionetUjit={filteredWaterStations}
          shorelineFeatures={filteredShorelineFeatures}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          fallback={data.fallback}
        />
      </div>
    </main>
  )
}

export default App
