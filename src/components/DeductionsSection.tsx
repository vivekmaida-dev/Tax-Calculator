import { useTaxStore } from '../store/taxStore'
import { CurrencyInput } from './CurrencyInput'
import { LabelWithTooltip } from './JargonTooltip'
import { Card } from './Card'

export function DeductionsSection() {
  const { inputs, setInputs } = useTaxStore()
  const d = inputs.deductions

  function updateD(partial: Partial<typeof d>) {
    setInputs({ deductions: { ...d, ...partial } })
  }

  return (
    <div className="space-y-6">
      <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 text-sm text-warning">
        These deductions are available mainly in the <strong>Old Tax Regime</strong>. The app automatically shows you which regime saves you more money.
      </div>

      {/* 80C */}
      <Card>
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-lg font-semibold text-tx-primary flex items-center gap-2">
            <span>💰</span> 80C — Investment Bucket
          </h3>
          <span className="text-xs bg-bg-tertiary text-tx-muted rounded-md px-2 py-1 shrink-0">Cap ₹1.5L</span>
        </div>
        <p className="text-sm text-tx-secondary mb-4">PF, PPF, ELSS, LIC premium, home loan principal, NSC — all count here.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput
            label="EPF / PF"
            value={d.sec80C || ''}
            helpText="Employee's own contribution"
            onChange={(e) => updateD({ sec80C: Number(e.target.value) })}
          />
          <CurrencyInput
            label="PPF / NSC / 5-yr FD"
            value={d.sec80CCC || ''}
            helpText="Post Office / bank schemes"
            onChange={(e) => updateD({ sec80CCC: Number(e.target.value) })}
          />
          <CurrencyInput
            label="ELSS / LIC Premium"
            value={d.sec80CCD1 || ''}
            helpText="Mutual funds or life insurance"
            onChange={(e) => updateD({ sec80CCD1: Number(e.target.value) })}
          />
        </div>
      </Card>

      {/* NPS */}
      <Card>
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-lg font-semibold text-tx-primary flex items-center gap-2">
            <span>🏦</span> NPS — Extra Tax Saving
          </h3>
          <span className="text-xs bg-success/20 text-success rounded-md px-2 py-1 shrink-0">+₹50K over 80C</span>
        </div>
        <p className="text-sm text-tx-secondary mb-4">National Pension Scheme has its own separate limit — entirely on top of your ₹1.5L 80C savings.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput
            label="Your NPS (80CCD 1B)"
            value={d.sec80CCD1B || ''}
            helpText="Up to ₹50,000 extra — old regime only"
            onChange={(e) => updateD({ sec80CCD1B: Number(e.target.value) })}
          />
          <CurrencyInput
            label="Employer NPS (80CCD-2)"
            value={d.sec80CCD2 || ''}
            helpText="Works in new regime too"
            onChange={(e) => updateD({ sec80CCD2: Number(e.target.value) })}
          />
        </div>
      </Card>

      {/* 80D */}
      <Card>
        <h3 className="text-lg font-semibold text-tx-primary mb-1 flex items-center gap-2">
          <span>🏥</span> Health Insurance (80D)
        </h3>
        <p className="text-sm text-tx-secondary mb-4">Up to ₹25,000 for yourself, ₹25,000–₹50,000 for parents.</p>
        <div className="grid grid-cols-2 gap-4 items-end">
          <CurrencyInput
            label="Self & family"
            value={d.sec80D_self || ''}
            helpText="Max ₹25,000"
            onChange={(e) => updateD({ sec80D_self: Number(e.target.value) })}
          />
          <CurrencyInput
            label="Parents"
            value={d.sec80D_parents || ''}
            helpText={d.parentsAge60Plus ? 'Max ₹50,000' : 'Max ₹25,000'}
            onChange={(e) => updateD({ sec80D_parents: Number(e.target.value) })}
          />
          <div className="col-span-2 flex items-center gap-3">
            <input
              id="parents60"
              type="checkbox"
              checked={d.parentsAge60Plus}
              onChange={(e) => updateD({ parentsAge60Plus: e.target.checked })}
              className="w-4 h-4 rounded accent-brand-teal"
            />
            <label htmlFor="parents60" className="text-sm text-tx-secondary cursor-pointer">
              My parents are 60+ (raises their limit to ₹50,000)
            </label>
          </div>
        </div>
      </Card>

      {/* Loans & others */}
      <Card>
        <h3 className="text-lg font-semibold text-tx-primary mb-4 flex items-center gap-2">
          <span>📚</span> Loans & Other Deductions
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput
            label="Education Loan Interest (80E)"
            value={d.sec80E || ''}
            helpText="No cap — interest only, up to 8 years"
            onChange={(e) => updateD({ sec80E: Number(e.target.value) })}
          />
          <CurrencyInput
            label="Savings Bank Interest (80TTA)"
            value={d.sec80TTA || ''}
            helpText="Max ₹10,000 — below 60 only"
            onChange={(e) => updateD({ sec80TTA: Number(e.target.value) })}
          />
          <CurrencyInput
            label="Donations to Charities (80G)"
            value={d.sec80G || ''}
            helpText="Digital payments only; no cash > ₹2K"
            onChange={(e) => updateD({ sec80G: Number(e.target.value) })}
          />
          <CurrencyInput
            label="Rent Paid — no HRA (80GG)"
            value={d.sec80GG || ''}
            helpText="Only if HRA is not part of your salary"
            onChange={(e) => updateD({ sec80GG: Number(e.target.value) })}
          />
        </div>
      </Card>
    </div>
  )
}
