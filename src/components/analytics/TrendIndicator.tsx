import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react'
import type { TrendDirection } from '../../types/gis'

interface TrendIndicatorProps {
  trend: TrendDirection
  label?: string
}

export function TrendIndicator({ trend, label }: TrendIndicatorProps) {
  if (trend === 'rritje') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-200">
        <ArrowUpRight className="h-3.5 w-3.5" />
        {label ?? 'Në rritje'}
      </span>
    )
  }

  if (trend === 'ulje') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-200">
        <ArrowDownRight className="h-3.5 w-3.5" />
        {label ?? 'Në ulje'}
      </span>
    )
  }

  if (trend === 'stabile') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-slate-400/40 bg-slate-500/10 px-2 py-0.5 text-xs font-medium text-slate-200">
        <ArrowRight className="h-3.5 w-3.5" />
        {label ?? 'Stabile'}
      </span>
    )
  }

  return assertNever(trend)
}

function assertNever(value: never): never {
  throw new Error(`Trend i panjohur: ${String(value)}`)
}
