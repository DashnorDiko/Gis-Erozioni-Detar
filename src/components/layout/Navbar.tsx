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
    <header className="flex h-16 items-center justify-between border-b border-slate-700 bg-slate-900 px-6">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-cyan-500/20 p-2 text-cyan-300">
          <Waves className="h-5 w-5" />
        </div>
        <h1 className="text-lg font-semibold tracking-tight text-slate-50">GeoCoast AL</h1>
      </div>
      <div className="flex items-center gap-3">
        <TimeFilter value={timeRange} onChange={onTimeRangeChange} loading={loading} />
        <span className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-200">
          Pamje Paraprake
        </span>
      </div>
    </header>
  )
}
