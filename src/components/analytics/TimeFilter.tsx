import { CalendarRange } from 'lucide-react'
import { formatRangeLabel, rangeFromPreset } from '../../lib/timeFilter'
import type { TimePreset, TimeRange } from '../../types/gis'

interface TimeFilterProps {
  value: TimeRange
  onChange: (next: TimeRange) => void
  loading: boolean
}

const PRESET_OPTIONS: Array<{ id: TimePreset; label: string }> = [
  { id: '7d', label: '7 ditë' },
  { id: '30d', label: '30 ditë' },
  { id: '90d', label: '90 ditë' },
]

export function TimeFilter({ value, onChange, loading }: TimeFilterProps) {
  const isCustom = value.preset === 'custom'

  return (
    <div className="flex items-center gap-2">
      <select
        value={isCustom ? 'custom' : value.preset}
        disabled={loading}
        onChange={(event) => {
          const nextPreset = event.target.value as TimePreset
          if (nextPreset === 'custom') {
            onChange({ ...value, preset: 'custom' })
            return
          }
          onChange(rangeFromPreset(nextPreset))
        }}
        className="rounded-md border border-slate-700 bg-slate-900/80 px-2 py-1.5 text-xs text-slate-100 outline-none focus:border-cyan-400 lg:hidden"
      >
        {PRESET_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
        <option value="custom">Periudhë</option>
      </select>

      <div className="hidden items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-2 py-1.5 lg:flex">
        <CalendarRange className="h-4 w-4 text-cyan-200" />
        {PRESET_OPTIONS.map((option) => {
          const active = value.preset === option.id
          return (
            <button
              key={option.id}
              type="button"
              disabled={loading}
              onClick={() => onChange(rangeFromPreset(option.id))}
              className={`rounded-md px-2 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-cyan-500/20 text-cyan-100'
                  : 'text-slate-300 hover:bg-slate-700 hover:text-slate-100'
              }`}
            >
              {option.label}
            </button>
          )
        })}
        <button
          type="button"
          disabled={loading}
          onClick={() => onChange({ ...value, preset: 'custom' })}
          className={`rounded-md px-2 py-1 text-xs font-medium transition ${
            isCustom ? 'bg-cyan-500/20 text-cyan-100' : 'text-slate-300 hover:bg-slate-700 hover:text-slate-100'
          }`}
        >
          Periudhë
        </button>
      </div>

      {isCustom ? (
        <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-2 py-1.5">
          <input
            type="date"
            value={value.nga}
            disabled={loading}
            onChange={(event) =>
              onChange({
                ...value,
                nga: event.target.value,
              })
            }
            className="rounded border border-slate-600 bg-slate-900 px-2 py-1 text-xs text-slate-100 outline-none focus:border-cyan-400"
          />
          <span className="text-xs text-slate-300">deri</span>
          <input
            type="date"
            value={value.deri}
            disabled={loading}
            onChange={(event) =>
              onChange({
                ...value,
                deri: event.target.value,
              })
            }
            className="rounded border border-slate-600 bg-slate-900 px-2 py-1 text-xs text-slate-100 outline-none focus:border-cyan-400"
          />
        </div>
      ) : (
        <span className="hidden text-xs text-slate-300 md:inline">{formatRangeLabel(value)}</span>
      )}
    </div>
  )
}
