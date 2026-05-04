import { Waves } from 'lucide-react'
import { TimeFilter } from '../analytics/TimeFilter'
import type { TimeRange } from '../../types/gis'

interface NavbarProps {
  timeRange: TimeRange
  loading: boolean
  onTimeRangeChange: (next: TimeRange) => void
}

export function Navbar({ timeRange, loading, onTimeRangeChange }: NavbarProps) {
  return (
    <header className="flex h-18 items-center justify-between border-b border-slate-800/80 bg-slate-950/80 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/15 p-2 text-cyan-200 shadow-[0_0_0_1px_rgba(14,116,144,0.2)]">
          <Waves className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-slate-50">GeoCoast AL</h1>
          <p className="hidden text-xs text-slate-400 md:block">Monitorim bregdetar, cilësi uji dhe erozion</p>
        </div>
      </div>
      <div className="flex items-center gap-2 md:gap-3">
        <TimeFilter value={timeRange} onChange={onTimeRangeChange} loading={loading} />
        <span className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-medium text-cyan-100 md:px-3 md:text-xs">
          Pamje Paraprake
        </span>
      </div>
    </header>
  )
}
