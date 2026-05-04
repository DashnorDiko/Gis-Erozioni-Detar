import { Droplets, MapPin, Maximize } from 'lucide-react'
import { AnomalyBadge } from '../analytics/AnomalyBadge'
import { TrendIndicator } from '../analytics/TrendIndicator'
import { focusFromRegion, focusFromSubZone } from '../../lib/mapFocus'
import { formatRangeLabel } from '../../lib/timeFilter'
import type {
  AdvancedAnalyticsFilters,
  ErosionSegmentAnalytics,
  FocusTarget,
  RegionAnalytics,
  ShorelineFeature,
  ShorelineFilter,
  TimeRange,
  WaterStationAnalytics,
} from '../../types/gis'

interface SidebarProps {
  range: TimeRange
  rajonet: RegionAnalytics[]
  waterStations: WaterStationAnalytics[]
  erosionSegments: ErosionSegmentAnalytics[]
  shorelineFeatures: ShorelineFeature[]
  shorelineFilter: ShorelineFilter
  onShorelineFilterChange: (next: ShorelineFilter) => void
  advancedFilters: AdvancedAnalyticsFilters
  erosionBounds: { min: number; max: number }
  onAdvancedFiltersChange: (next: AdvancedAnalyticsFilters) => void
  isLoading: boolean
  isRefreshing: boolean
  error: string | null
  onRetry: () => void
  onRegionSelect: (target: FocusTarget) => void
  onSubZoneSelect: (target: FocusTarget) => void
}

function regionIcon(regionId: string) {
  if (regionId === 'lezhe') {
    return <MapPin className="h-4 w-4 text-rose-300" />
  }

  return <Droplets className="h-4 w-4 text-amber-300" />
}

export function Sidebar({
  range,
  rajonet,
  waterStations,
  erosionSegments,
  shorelineFeatures,
  shorelineFilter,
  onShorelineFilterChange,
  advancedFilters,
  erosionBounds,
  onAdvancedFiltersChange,
  isLoading,
  isRefreshing,
  error,
  onRetry,
  onRegionSelect,
  onSubZoneSelect,
}: SidebarProps) {
  const observationOptions = shorelineFeatures.map((feature) => ({
    value: feature.observationId,
    label: `${feature.observationId} (${feature.zoneName})`,
  }))
  const filteredObservationCount =
    shorelineFilter.observationId === 'all'
      ? observationOptions.length
      : observationOptions.filter((option) => option.value === shorelineFilter.observationId).length
  const waterAnomalyCount = waterStations.filter((station) => station.anomali).length
  const erosionAnomalyCount = erosionSegments.filter((segment) => segment.anomali).length

  return (
    <aside className="w-[22rem] shrink-0 overflow-y-auto border-r border-slate-800/80 bg-slate-900/60 p-3 backdrop-blur md:p-4 xl:w-96">
      <div className="space-y-4">
        <section className="rounded-2xl border border-slate-700/70 bg-slate-900/95 p-4 shadow-lg shadow-slate-950/40">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Rajonet Kryesore</h2>
          <p className="mt-2 text-sm text-slate-400">Zgjidhni një rajon ose nën-zonë për fokusim në hartë.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className="rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2 py-1 text-xs text-cyan-200">
              Filtri aktiv: {formatRangeLabel(range)}
            </p>
            <p className="rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300">
              Rajone: {rajonet.length}
            </p>
          </div>
          {isRefreshing ? <p className="mt-2 text-xs text-slate-400">Duke përditësuar të dhënat...</p> : null}
          {error ? (
            <div className="mt-3 rounded-lg border border-amber-400/30 bg-amber-500/10 p-2 text-xs text-amber-200">
              <p>{error}</p>
              <button
                type="button"
                onClick={onRetry}
                className="mt-2 rounded border border-amber-300/40 px-2 py-1 font-medium hover:bg-amber-500/20"
              >
                Provo përsëri
              </button>
            </div>
          ) : null}
        </section>

        <section className="rounded-2xl border border-slate-700/70 bg-slate-900/95 p-4 shadow-lg shadow-slate-950/40">
          <h3 className="text-sm font-semibold text-slate-100">Filtër i Vijës Bregdetare Reale</h3>
          <p className="mt-2 text-xs text-slate-400">Filtro segmentet e dataset-it të ri që shfaqen në hartë.</p>
          <p className="mt-2 text-xs text-cyan-200">
            Segmente në pamje: {filteredObservationCount}/{observationOptions.length}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2">
            <label className="text-xs text-slate-300" htmlFor="shoreline-region-filter">
              Rajoni
            </label>
            <select
              id="shoreline-region-filter"
              value={shorelineFilter.regionId}
              onChange={(event) =>
                onShorelineFilterChange({
                  ...shorelineFilter,
                  regionId: event.target.value as ShorelineFilter['regionId'],
                })
              }
              className="rounded-md border border-slate-600 bg-slate-800 px-2 py-1.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
            >
              <option value="all">Të gjitha</option>
              <option value="durres">Durrës</option>
              <option value="lezhe">Lezhë</option>
            </select>

            <label className="mt-2 text-xs text-slate-300" htmlFor="shoreline-segment-filter">
              Segmenti
            </label>
            <select
              id="shoreline-segment-filter"
              value={shorelineFilter.observationId}
              onChange={(event) =>
                onShorelineFilterChange({
                  ...shorelineFilter,
                  observationId: event.target.value,
                })
              }
              className="rounded-md border border-slate-600 bg-slate-800 px-2 py-1.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
            >
              <option value="all">Të gjithë segmentet</option>
              {observationOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-700/70 bg-slate-900/95 p-4 shadow-lg shadow-slate-950/40">
          <h3 className="text-sm font-semibold text-slate-100">Filtra Statistikorë të Avancuar</h3>
          <p className="mt-2 text-xs text-slate-400">Filtro shtresat sipas trendeve, anomalive dhe amplitudës së erozionit.</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-md border border-slate-700 bg-slate-800/70 p-2 text-slate-200">
              <p className="text-slate-400">Stacione uji</p>
              <p className="mt-1 text-sm font-semibold">{waterStations.length}</p>
            </div>
            <div className="rounded-md border border-slate-700 bg-slate-800/70 p-2 text-slate-200">
              <p className="text-slate-400">Segmente erozioni</p>
              <p className="mt-1 text-sm font-semibold">{erosionSegments.length}</p>
            </div>
            <div className="rounded-md border border-slate-700 bg-slate-800/70 p-2 text-slate-200">
              <p className="text-slate-400">Anomali uji</p>
              <p className="mt-1 text-sm font-semibold">{waterAnomalyCount}</p>
            </div>
            <div className="rounded-md border border-slate-700 bg-slate-800/70 p-2 text-slate-200">
              <p className="text-slate-400">Anomali erozioni</p>
              <p className="mt-1 text-sm font-semibold">{erosionAnomalyCount}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2">
            <label className="text-xs text-slate-300" htmlFor="water-status-filter">
              Statusi i ujit
            </label>
            <select
              id="water-status-filter"
              value={advancedFilters.waterStatus}
              onChange={(event) =>
                onAdvancedFiltersChange({
                  ...advancedFilters,
                  waterStatus: event.target.value as AdvancedAnalyticsFilters['waterStatus'],
                })
              }
              className="rounded-md border border-slate-600 bg-slate-800 px-2 py-1.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
            >
              <option value="all">Të gjithë statuset</option>
              <option value="Shkëlqyer">Shkëlqyer</option>
              <option value="Mjaftueshëm">Mjaftueshëm</option>
              <option value="Dobët">Dobët</option>
            </select>

            <label className="mt-2 text-xs text-slate-300" htmlFor="water-trend-filter">
              Trendi i ujit
            </label>
            <select
              id="water-trend-filter"
              value={advancedFilters.waterTrend}
              onChange={(event) =>
                onAdvancedFiltersChange({
                  ...advancedFilters,
                  waterTrend: event.target.value as AdvancedAnalyticsFilters['waterTrend'],
                })
              }
              className="rounded-md border border-slate-600 bg-slate-800 px-2 py-1.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
            >
              <option value="all">Të gjithë trendet</option>
              <option value="rritje">Në rritje</option>
              <option value="stabile">Stabile</option>
              <option value="ulje">Në ulje</option>
            </select>

            <label className="mt-2 text-xs text-slate-300" htmlFor="erosion-trend-filter">
              Trendi i erozionit
            </label>
            <select
              id="erosion-trend-filter"
              value={advancedFilters.erosionTrend}
              onChange={(event) =>
                onAdvancedFiltersChange({
                  ...advancedFilters,
                  erosionTrend: event.target.value as AdvancedAnalyticsFilters['erosionTrend'],
                })
              }
              className="rounded-md border border-slate-600 bg-slate-800 px-2 py-1.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
            >
              <option value="all">Të gjithë trendet</option>
              <option value="rritje">Në rritje</option>
              <option value="stabile">Stabile</option>
              <option value="ulje">Në ulje</option>
            </select>

            <div className="mt-2 grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-300" htmlFor="erosion-min-filter">
                  Erozion min (m)
                </label>
                <input
                  id="erosion-min-filter"
                  type="number"
                  min={erosionBounds.min}
                  max={erosionBounds.max}
                  step={0.1}
                  value={advancedFilters.erosionMin}
                  onChange={(event) =>
                    onAdvancedFiltersChange({
                      ...advancedFilters,
                      erosionMin: Number(event.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-md border border-slate-600 bg-slate-800 px-2 py-1.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-xs text-slate-300" htmlFor="erosion-max-filter">
                  Erozion max (m)
                </label>
                <input
                  id="erosion-max-filter"
                  type="number"
                  min={erosionBounds.min}
                  max={erosionBounds.max}
                  step={0.1}
                  value={advancedFilters.erosionMax}
                  onChange={(event) =>
                    onAdvancedFiltersChange({
                      ...advancedFilters,
                      erosionMax: Number(event.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-md border border-slate-600 bg-slate-800 px-2 py-1.5 text-sm text-slate-100 outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <label className="mt-3 inline-flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={advancedFilters.anomaliesOnly}
                onChange={(event) =>
                  onAdvancedFiltersChange({
                    ...advancedFilters,
                    anomaliesOnly: event.target.checked,
                  })
                }
                className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-cyan-400 focus:ring-cyan-400"
              />
              Trego vetëm anomali
            </label>
          </div>
        </section>

        {isLoading ? (
          <section className="rounded-2xl border border-slate-700/70 bg-slate-900/95 p-4 text-sm text-slate-300 shadow-lg shadow-slate-950/40">
            Duke ngarkuar statistikat...
          </section>
        ) : null}

        {!isLoading && rajonet.length === 0 ? (
          <section className="rounded-2xl border border-slate-700/70 bg-slate-900/95 p-4 text-sm text-slate-300 shadow-lg shadow-slate-950/40">
            Nuk ka të dhëna për periudhën e zgjedhur.
          </section>
        ) : null}

        {rajonet.map((region) => (
          <article key={region.id} className="rounded-2xl border border-slate-700/70 bg-slate-900/95 p-4 shadow-lg shadow-slate-950/40">
            <button
              type="button"
              onClick={() => onRegionSelect(focusFromRegion(region))}
              className="flex w-full items-center justify-between rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-2 text-left transition hover:border-cyan-400/50 hover:bg-slate-800"
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                {regionIcon(region.id)}
                {region.emri}
              </span>
              <Maximize className="h-4 w-4 text-slate-400" />
            </button>

            <div className="mt-3 space-y-2">
              <p className="text-sm text-slate-300">Fokus: {region.fokusi}</p>
              <p className="text-sm text-slate-400">{region.statistika}</p>
              <div className="flex items-center gap-2">
                <TrendIndicator trend={region.trendUji} label="Trend cilësie uji" />
                <AnomalyBadge count={region.anomaliCount} />
              </div>
              <p className="text-xs text-slate-400">
                Ndryshim erozioni në rajon: +{region.ndryshimErozioniMetra.toFixed(2)}m
              </p>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {region.nenZonaAnalytics.map((subZone) => (
                <button
                  key={subZone.id}
                  type="button"
                  onClick={() => onSubZoneSelect(focusFromSubZone(subZone))}
                  className="rounded-md border border-slate-600 bg-slate-800/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-100"
                >
                  <span>{subZone.emri}</span>
                  <span className="ml-2 text-[10px] text-slate-400">+{subZone.ndryshimMetra.toFixed(2)}m</span>
                </button>
              ))}
            </div>
          </article>
        ))}

        <section className="rounded-2xl border border-slate-700/70 bg-slate-900/95 p-4 shadow-lg shadow-slate-950/40">
          <h3 className="text-sm font-semibold text-slate-100">Legjenda e Hartës</h3>
          <div className="mt-3 space-y-2 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <span className="inline-block h-0 w-8 border-t-2 border-dashed border-rose-500" />
              Vijë e erozionit bregdetar (ndryshim sipas periudhës)
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-0 w-8 border-t-2 border-cyan-400" />
              Vijë bregdetare reale (dataset i importuar)
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-full bg-emerald-500" />
              Marker i cilësisë së ujit: Shkëlqyer
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-full bg-amber-400" />
              Marker i cilësisë së ujit: Mjaftueshëm
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-full bg-rose-500" />
              Marker i cilësisë së ujit: Dobët
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-full bg-amber-300" />
              Shenjë anomali: përkeqësim i trendit
            </div>
          </div>
        </section>
      </div>
    </aside>
  )
}
