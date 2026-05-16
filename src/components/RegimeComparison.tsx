import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import type { TaxResult } from '../store/types'
import { formatINR, formatPercent } from '../lib/formatters'
import { Card } from './Card'
import { useTaxStore } from '../store/taxStore'

interface Props {
  result: TaxResult
}

export function RegimeComparison({ result }: Props) {
  const { newRegime: n, oldRegime: o, recommendedRegime } = result
  const { selectedRegime, setSelectedRegime } = useTaxStore()
  const activeRegime = selectedRegime ?? recommendedRegime
  const saving = Math.abs(n.totalTax - o.totalTax)

  const chartData = [
    { name: 'New System', tax: n.totalTax, takeHome: n.grossTotalIncome - n.totalTax },
    { name: 'Old System', tax: o.totalTax, takeHome: o.grossTotalIncome - o.totalTax },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="text-lg font-semibold text-tx-primary">Choose Your Tax System</h3>
        <span className={`text-xs px-3 py-1 rounded-full font-medium ${
          recommendedRegime === 'new'
            ? 'bg-brand-tealLight text-brand-tealDark'
            : 'bg-success/20 text-success'
        }`}>
          {recommendedRegime === 'new' ? 'New system recommended' : 'Old system recommended'}
        </span>
      </div>

      <p className="text-sm text-tx-secondary">{result.recommendationReason}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* New Regime */}
        <button
          type="button"
          onClick={() => setSelectedRegime('new')}
          className={`text-left rounded-2xl border-2 p-4 space-y-3 transition-all ${
            activeRegime === 'new'
              ? 'border-brand-teal bg-brand-teal/5'
              : 'border-bg-tertiary hover:border-brand-teal/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-tx-primary">New System</h4>
            <div className="flex gap-1.5">
              {activeRegime === 'new' && <span className="text-xs bg-brand-teal text-white rounded-md px-2 py-0.5">Selected</span>}
              {recommendedRegime === 'new' && <span className="text-xs bg-brand-tealLight text-brand-tealDark rounded-md px-2 py-0.5">Recommended</span>}
            </div>
          </div>
          <p className="text-xs text-tx-secondary">Simpler, lower rates, fewer deductions</p>
          <div>
            <p className="text-3xl font-bold text-tx-primary font-mono">{formatINR(n.totalTax)}</p>
            <p className="text-xs text-tx-muted">total tax</p>
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-tx-secondary">Monthly take-home</span>
              <span className="font-mono text-tx-primary">{formatINR(Math.round((n.grossTotalIncome - n.totalTax) / 12))}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-tx-secondary">Effective rate</span>
              <span className="font-mono text-tx-primary">{formatPercent(n.effectiveRate)}</span>
            </div>
          </div>
        </button>

        {/* Old Regime */}
        <button
          type="button"
          onClick={() => setSelectedRegime('old')}
          className={`text-left rounded-2xl border-2 p-4 space-y-3 transition-all ${
            activeRegime === 'old'
              ? 'border-brand-teal bg-brand-teal/5'
              : 'border-bg-tertiary hover:border-brand-teal/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-tx-primary">Old System</h4>
            <div className="flex gap-1.5">
              {activeRegime === 'old' && <span className="text-xs bg-brand-teal text-white rounded-md px-2 py-0.5">Selected</span>}
              {recommendedRegime === 'old' && <span className="text-xs bg-success/20 text-success rounded-md px-2 py-0.5">Recommended</span>}
            </div>
          </div>
          <p className="text-xs text-tx-secondary">More deductions, slightly higher rates</p>
          <div>
            <p className="text-3xl font-bold text-tx-primary font-mono">{formatINR(o.totalTax)}</p>
            <p className="text-xs text-tx-muted">total tax</p>
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-tx-secondary">Monthly take-home</span>
              <span className="font-mono text-tx-primary">{formatINR(Math.round((o.grossTotalIncome - o.totalTax) / 12))}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-tx-secondary">Effective rate</span>
              <span className="font-mono text-tx-primary">{formatPercent(o.effectiveRate)}</span>
            </div>
          </div>
          {o.deductionsLostInNewRegime && o.deductionsLostInNewRegime.length > 0 && (
            <div className="pt-2 border-t border-bg-tertiary">
              <p className="text-xs text-tx-muted mb-1">Deductions you'd lose in new system:</p>
              {o.deductionsLostInNewRegime.slice(0, 4).map((d, i) => (
                <p key={i} className="text-xs text-warning">{d}</p>
              ))}
            </div>
          )}
        </button>
      </div>

      {saving > 0 && (
        <p className="text-sm text-success font-medium">
          💡 You save {formatINR(saving)} by choosing the {recommendedRegime === 'new' ? 'new' : 'old'} system.
        </p>
      )}

      {/* Bar chart */}
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '8px', color: '#F1F5F9' }}
              formatter={(value: number) => formatINR(value)}
            />
            <Bar dataKey="tax" name="Tax" stackId="a" radius={[0, 0, 0, 0]}>
              {chartData.map((_, i) => (
                <Cell key={i} fill={i === (recommendedRegime === 'new' ? 0 : 1) ? '#EF4444' : '#F87171'} />
              ))}
            </Bar>
            <Bar dataKey="takeHome" name="Take Home" stackId="a" radius={[4, 4, 0, 0]}>
              {chartData.map((_, i) => (
                <Cell key={i} fill={i === (recommendedRegime === 'new' ? 0 : 1) ? '#0D9488' : '#334155'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
