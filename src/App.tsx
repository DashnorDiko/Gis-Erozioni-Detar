import { useState } from 'react'
import { useTimeAnalytics } from './hooks/useTimeAnalytics'
import { rangeFromPreset } from './lib/timeFilter'
import { Navbar } from './components/layout/Navbar'
import { Sidebar } from './components/layout/Sidebar'
import { MapView } from './components/map/MapView'
import { createFocusRequest } from './lib/mapFocus'
import type { FocusRequest, FocusTarget, TimeRange } from './types/gis'

function App() {
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null)
  const [timeRange, setTimeRange] = useState<TimeRange>(() => rangeFromPreset('30d'))
  const { data, isLoading, isRefreshing, error, refetch } = useTimeAnalytics(timeRange)

  const handleFocus = (target: FocusTarget) => {
    setFocusRequest((current) => createFocusRequest(target, current?.id ?? 0))
  }

  return (
    <main className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <Navbar timeRange={timeRange} loading={isLoading || isRefreshing} onTimeRangeChange={setTimeRange} />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          range={data.range}
          rajonet={data.rajonet}
          onRegionSelect={handleFocus}
          onSubZoneSelect={handleFocus}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          error={error}
          onRetry={refetch}
        />
        <MapView
          focusRequest={focusRequest}
          segmentetErozionit={data.segmentetErozionit}
          stacionetUjit={data.stacionetUjit}
          isLoading={isLoading}
          isRefreshing={isRefreshing}
          fallback={data.fallback}
        />
      </div>
    </main>
  )
}

export default App
