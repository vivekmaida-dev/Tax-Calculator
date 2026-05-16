import type { SlabBreakdown } from '../store/types'
import { formatINR } from '../lib/formatters'

const SLAB_COLORS: Record<number, string> = {
  0: '#6EE7B7',    // green — zero tax
  5: '#FDE68A',    // amber-200
  10: '#FCD34D',   // amber-300
  15: '#FCA5A5',   // red-300
  20: '#F87171',   // red-400
  25: '#F87171',
  30: '#EF4444',
}

interface Props {
  breakdown: SlabBreakdown[]
  taxableIncome: number
}

export function SlabVisualizer({ breakdown, taxableIncome }: Props) {
  const maxIncome = Math.max(taxableIncome, 2400000)

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-tx-secondary">Tax Slab Visualization</h4>

      {/* Color bar */}
      <div className="flex h-4 rounded-full overflow-hidden">
        {breakdown.map((slab, i) => {
          const width = (slab.incomeInSlab / taxableIncome) * 100
          return (
            <div
              key={i}
              className="transition-all"
              style={{
                width: `${width}%`,
                backgroundColor: SLAB_COLORS[slab.rate] ?? '#EF4444',
              }}
              title={`${slab.rate}% — ₹${slab.incomeInSlab.toLocaleString('en-IN')}`}
            />
          )
        })}
      </div>

      {/* Breakdown table */}
      <div className="space-y-1">
        {breakdown.map((slab, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-sm flex-shrink-0"
                style={{ backgroundColor: SLAB_COLORS[slab.rate] ?? '#EF4444' }}
              />
              <span className="text-tx-secondary">
                {formatINR(slab.from)} – {slab.to === Infinity ? 'above' : formatINR(slab.to)}
                {' '}at {slab.rate}%
              </span>
            </div>
            <div className="text-right">
              <span className="text-tx-primary font-mono">{formatINR(slab.taxOnSlab)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
