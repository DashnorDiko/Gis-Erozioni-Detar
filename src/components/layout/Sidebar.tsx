import { Droplets, MapPin, Maximize } from 'lucide-react'
import { regionetKryesore } from '../../data/mockGeoData'
import { focusFromRegion, focusFromSubZone } from '../../lib/mapFocus'
import type { FocusTarget } from '../../types/gis'

interface SidebarProps {
  onRegionSelect: (target: FocusTarget) => void
  onSubZoneSelect: (target: FocusTarget) => void
}

function regionIcon(regionId: string) {
  if (regionId === 'lezhe') {
    return <MapPin className="h-4 w-4 text-rose-300" />
  }

  return <Droplets className="h-4 w-4 text-amber-300" />
}

export function Sidebar({ onRegionSelect, onSubZoneSelect }: SidebarProps) {
  return (
    <aside className="w-96 shrink-0 overflow-y-auto border-r border-slate-700 bg-slate-900/70 p-4">
      <div className="space-y-4">
        <section className="rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Rajonet Kryesore</h2>
          <p className="mt-2 text-sm text-slate-400">Zgjidhni një rajon ose nën-zonë për fokusim në hartë.</p>
        </section>

        {regionetKryesore.map((region) => (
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
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {region.nenZona.map((subZone) => (
                <button
                  key={subZone.id}
                  type="button"
                  onClick={() => onSubZoneSelect(focusFromSubZone(subZone))}
                  className="rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-100"
                >
                  {subZone.emri}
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
              Vijë e erozionit bregdetar (referencë historike 2018)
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
          </div>
        </section>
      </div>
    </aside>
  )
}
