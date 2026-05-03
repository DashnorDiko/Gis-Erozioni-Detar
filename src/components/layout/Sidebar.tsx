import { Droplets, MapPin, Maximize } from 'lucide-react'
import { AnomalyBadge } from '../analytics/AnomalyBadge'
import { TrendIndicator } from '../analytics/TrendIndicator'
import { focusFromRegion, focusFromSubZone } from '../../lib/mapFocus'
import { formatRangeLabel } from '../../lib/timeFilter'
import type { FocusTarget, RegionAnalytics, TimeRange } from '../../types/gis'

interface SidebarProps {
  range: TimeRange
  rajonet: RegionAnalytics[]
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
  isLoading,
  isRefreshing,
  error,
  onRetry,
  onRegionSelect,
  onSubZoneSelect,
}: SidebarProps) {
  return (
    <aside className="w-96 shrink-0 overflow-y-auto border-r border-slate-700 bg-slate-900/70 p-4">
      <div className="space-y-4">
        <section className="rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Rajonet Kryesore</h2>
          <p className="mt-2 text-sm text-slate-400">Zgjidhni një rajon ose nën-zonë për fokusim në hartë.</p>
          <p className="mt-2 text-xs text-cyan-200">Filtri aktiv: {formatRangeLabel(range)}</p>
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

        {isLoading ? (
          <section className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300">
            Duke ngarkuar statistikat...
          </section>
        ) : null}

        {!isLoading && rajonet.length === 0 ? (
          <section className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300">
            Nuk ka të dhëna për periudhën e zgjedhur.
          </section>
        ) : null}

        {rajonet.map((region) => (
          <article key={region.id} className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <button
              type="button"
              onClick={() => onRegionSelect(focusFromRegion(region))}
              className="flex w-full items-center justify-between rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-left hover:border-cyan-400/50"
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
                  className="rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-100"
                >
                  <span>{subZone.emri}</span>
                  <span className="ml-2 text-[10px] text-slate-400">+{subZone.ndryshimMetra.toFixed(2)}m</span>
                </button>
              ))}
            </div>
          </article>
        ))}

        <section className="rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h3 className="text-sm font-semibold text-slate-100">Legjenda e Hartës</h3>
          <div className="mt-3 space-y-2 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <span className="inline-block h-0 w-8 border-t-2 border-dashed border-rose-500" />
              Vijë e erozionit bregdetar (ndryshim sipas periudhës)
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
