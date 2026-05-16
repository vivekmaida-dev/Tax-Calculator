import type { TaxResult } from '../store/types'
import { formatINR } from '../lib/formatters'

interface Props {
  result: TaxResult
}

export function AdvanceTaxCard({ result }: Props) {
  if (!result.advanceTaxRequired) return null

  return (
    <div className="bg-warning/10 border border-warning/30 rounded-2xl p-5 space-y-4">
      <h3 className="font-semibold text-tx-primary flex items-center gap-2">
        <span>📅</span> Advance Tax You Need to Pay
      </h3>
      <p className="text-sm text-tx-secondary">
        Since your remaining tax liability is{' '}
        <span className="font-mono text-warning">
          {formatINR(result.newRegime.totalTax - result.tdsTotal)}
        </span>
        {' '}(above ₹10,000), you must pay in installments to avoid interest.
      </p>

      <div className="space-y-2">
        {result.advanceTaxSchedule.map((item, i) => (
          <div key={i} className="flex justify-between items-center text-sm">
            <span className="text-tx-secondary">By {item.byDate}</span>
            <div className="text-right">
              <span className="font-mono text-tx-primary">{formatINR(item.amount)}</span>
              {item.interest234C > 0 && (
                <p className="text-xs text-danger">+{formatINR(item.interest234C)} interest if missed</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {result.interest234B > 0 && (
        <div className="border-t border-warning/20 pt-3 text-sm">
          <p className="text-danger">
            ⚠️ If you miss paying advance tax entirely: {formatINR(result.interest234B)} interest under Section 234B
          </p>
        </div>
      )}
    </div>
  )
}
