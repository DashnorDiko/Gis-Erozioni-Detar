import { AlertTriangle } from 'lucide-react'

interface AnomalyBadgeProps {
  count?: number
}

export function AnomalyBadge({ count }: AnomalyBadgeProps) {
  if (!count || count <= 0) {
    return null
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-200">
      <AlertTriangle className="h-3.5 w-3.5" />
      Anomali: {count}
    </span>
  )
}
