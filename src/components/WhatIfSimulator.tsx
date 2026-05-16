import type { TaxResult } from '../store/types'
import { formatINR } from '../lib/formatters'
import { useTaxStore } from '../store/taxStore'

interface Props {
  result: TaxResult
}

export function WhatIfSimulator({ result }: Props) {
  const { setInputs, inputs, compute } = useTaxStore()

  function apply(section: string, amount: number) {
    const d = inputs.deductions
    if (section === '80C') setInputs({ deductions: { ...d, sec80C: Math.min(150000, (d.sec80C ?? 0) + amount) } })
    if (section === '80CCD(1B)') setInputs({ deductions: { ...d, sec80CCD1B: Math.min(50000, amount) } })
    if (section === '80D') setInputs({ deductions: { ...d, sec80D_self: Math.min(25000, amount) } })
    setTimeout(() => compute(), 100)
  }

  if (result.whatIfOpportunities.length === 0) {
    return (
      <div className="text-center py-8 text-tx-muted text-sm">
        🎉 You are maximizing your available deductions! Great job.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-tx-primary">How To Pay Less Tax This Year</h3>
      <p className="text-sm text-tx-secondary">These are savings opportunities you haven't used yet.</p>

      {result.whatIfOpportunities.map((opp, i) => (
        <div
          key={i}
          className="bg-bg-secondary border border-bg-tertiary rounded-xl p-4 flex items-start justify-between gap-4"
        >
          <div className="flex-1">
            <p className="font-medium text-tx-primary text-sm">{opp.label}</p>
            <p className="text-xs text-tx-secondary mt-1">{opp.description}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-success font-mono font-semibold">{formatINR(opp.taxSaving)}</p>
            <p className="text-xs text-tx-muted">tax saved</p>
            <button
              type="button"
              onClick={() => apply(opp.section, opp.maxAmount - opp.currentAmount)}
              className="mt-2 text-xs bg-brand-teal hover:bg-brand-tealDark text-white rounded-lg px-3 py-1.5 transition-colors"
            >
              Add This
            </button>
          </div>
        </div>
      ))}

      {result.whatIfOpportunities.length > 0 && (
        <div className="bg-success/10 border border-success/30 rounded-xl p-4">
          <p className="text-sm text-success font-medium">
            Maximum possible savings:{' '}
            {formatINR(result.whatIfOpportunities.reduce((s, o) => s + o.taxSaving, 0))}
          </p>
          <p className="text-xs text-tx-secondary mt-1">If you use all the above opportunities optimally</p>
        </div>
      )}
    </div>
  )
}
