import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import type { TaxResult, RegimeTaxResult } from '../store/types'
import { formatINR, formatPercent, formatLakh } from '../lib/formatters'
import { SlabVisualizer } from './SlabVisualizer'
import { RegimeComparison } from './RegimeComparison'
import { AdvanceTaxCard } from './AdvanceTaxCard'
import { WhatIfSimulator } from './WhatIfSimulator'
import { WarningPanel } from './WarningPanel'
import { Card } from './Card'
import { useTaxStore } from '../store/taxStore'

interface Props {
  result: TaxResult
}

function SummaryRow({ label, value, sub, color, bold }: {
  label: string
  value: string
  sub?: string
  color?: string
  bold?: boolean
}) {
  return (
    <div className={`flex justify-between items-start py-2 border-b border-bg-tertiary last:border-0 ${bold ? 'font-semibold' : ''}`}>
      <span className="text-tx-secondary text-sm">{label}</span>
      <div className="text-right">
        <span className={`font-mono text-sm ${color ?? 'text-tx-primary'}`}>{value}</span>
        {sub && <p className="text-xs text-tx-muted">{sub}</p>}
      </div>
    </div>
  )
}

function RegimeSummary({ r }: { r: RegimeTaxResult }) {
  const pieData = [
    { name: 'Tax', value: r.totalTax },
    { name: 'Take Home', value: Math.max(0, r.grossTotalIncome - r.totalTax) },
  ]

  return (
    <div className="space-y-4">
      {/* Big number */}
      <div className="text-center py-4">
        <p className="text-5xl font-bold text-tx-primary font-mono tabular-nums">
          {formatLakh(r.totalTax)}
        </p>
        <p className="text-tx-muted text-sm mt-1">Total Tax Payable</p>
        <p className="text-tx-secondary text-sm mt-1">
          Effective rate: <span className="text-tx-primary">{formatPercent(r.effectiveRate)}</span>
          {' '}— out of every ₹100 you earn, ₹{r.effectiveRate.toFixed(1)} goes as tax
        </p>
      </div>

      {/* Donut */}
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={75}
              paddingAngle={2}
              dataKey="value"
            >
              <Cell fill="#EF4444" />
              <Cell fill="#0D9488" />
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '8px', color: '#F1F5F9' }}
              formatter={(v: number) => formatINR(v)}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Income breakdown */}
      <Card>
        <h4 className="font-semibold text-tx-primary text-sm mb-3">What You Earned</h4>
        <SummaryRow label="Your total earnings" value={formatINR(r.grossTotalIncome)} />
        <SummaryRow label="Deductions (investments, insurance, etc.)" value={`−${formatINR(r.totalDeductions)}`} color="text-success" />
        <SummaryRow label="Amount the government taxes" value={formatINR(r.taxableIncome)} bold />
      </Card>

      {/* Slab viz */}
      <Card>
        <h4 className="font-semibold text-tx-primary text-sm mb-3">How Tax Is Calculated</h4>
        <SlabVisualizer breakdown={r.slabBreakdown} taxableIncome={r.taxableIncome} />

        <div className="mt-4 space-y-1 border-t border-bg-tertiary pt-4">
          {r.capitalGainsTax > 0 && (
            <SummaryRow label="Capital gains tax (separate)" value={formatINR(r.capitalGainsTax)} />
          )}
          {r.rebate87A > 0 && (
            <SummaryRow
              label="Government rebate — you get this back (87A)"
              value={`−${formatINR(r.rebate87A)}`}
              color="text-success"
              sub="Full discount if income ≤ ₹12L in new regime"
            />
          )}
          {r.surcharge > 0 && (
            <SummaryRow
              label="Extra charge for high earners (surcharge)"
              value={`+${formatINR(r.surcharge - r.marginalRelief)}`}
              color="text-warning"
            />
          )}
          <SummaryRow
            label="Health & education fund contribution (4% cess)"
            value={`+${formatINR(r.cess)}`}
          />
          <SummaryRow label="YOUR TOTAL TAX" value={formatINR(r.totalTax)} color="text-brand-teal" bold />
        </div>
      </Card>
    </div>
  )
}

export function TaxSummary({ result }: Props) {
  const { inputs, setStep, compute, selectedRegime } = useTaxStore()
  const activeRegime = selectedRegime ?? result.recommendedRegime
  const recommended = activeRegime === 'new' ? result.newRegime : result.oldRegime

  const monthlyTakeHome = Math.round((recommended.grossTotalIncome - recommended.totalTax) / 12)

  return (
    <div className="space-y-8" id="tax-summary">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-tx-primary mb-1">Your Tax Summary</h1>
        <p className="text-tx-secondary text-sm">FY 2025-26 | AY 2026-27</p>
      </div>

      {/* Result card */}
      <RegimeSummary r={recommended} />

      {/* What this means */}
      <Card>
        <h4 className="font-semibold text-tx-primary text-sm mb-3">What This Means For You</h4>

        {result.refundDue > 0 ? (
          <div className="bg-success/10 border border-success/30 rounded-xl p-4 mb-3">
            <p className="text-success font-semibold">✅ You will get a REFUND of {formatINR(result.refundDue)}</p>
            <p className="text-tx-secondary text-xs mt-1">Your employer deducted more tax than needed. File your ITR to claim this back from the government.</p>
          </div>
        ) : result.balanceTax > 0 ? (
          <div className="bg-danger/10 border border-danger/30 rounded-xl p-4 mb-3">
            <p className="text-danger font-semibold">⚠️ You OWE {formatINR(result.balanceTax)} more</p>
            <p className="text-tx-secondary text-xs mt-1">Pay this as Self-Assessment Tax before filing your ITR.</p>
          </div>
        ) : (
          <div className="bg-success/10 border border-success/30 rounded-xl p-4 mb-3">
            <p className="text-success font-semibold">✅ You are all square — no refund, no payment due</p>
          </div>
        )}

        <SummaryRow label="Monthly take-home after tax" value={formatINR(monthlyTakeHome)} color="text-success" />
        <SummaryRow label="Annual take-home after tax" value={formatINR(recommended.grossTotalIncome - recommended.totalTax)} />
        <SummaryRow label="Tax already paid (TDS + advance)" value={formatINR(result.totalTaxPaid)} />
      </Card>

      {/* Regime comparison */}
      <Card>
        <RegimeComparison result={result} />
      </Card>

      {/* Advance tax */}
      <AdvanceTaxCard result={result} />

      {/* What-if simulator */}
      <Card>
        <WhatIfSimulator result={result} />
      </Card>

      {/* Warnings */}
      <Card>
        <WarningPanel result={result} />
      </Card>

      {/* Disclaimer */}
      <div className="bg-bg-secondary border border-bg-tertiary rounded-xl p-4 text-xs text-tx-muted">
        This is an estimate based on the information you provided. File your official ITR at{' '}
        <span className="text-brand-teal">incometax.gov.in</span> or consult a Chartered Accountant.
        Tax laws may change — verify with the latest Finance Act.
      </div>

      {/* Actions */}
      <div className="flex gap-4 flex-wrap">
        <button
          type="button"
          onClick={() => setStep('income')}
          className="flex-1 py-3 bg-bg-tertiary hover:bg-bg-secondary text-tx-primary rounded-xl font-medium transition-colors"
        >
          ← Edit Details
        </button>
        <button
          type="button"
          onClick={() => {
            compute()
          }}
          className="flex-1 py-3 bg-brand-teal hover:bg-brand-tealDark text-white rounded-xl font-medium transition-colors"
        >
          Recalculate
        </button>
      </div>
    </div>
  )
}
