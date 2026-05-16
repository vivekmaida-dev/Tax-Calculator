import type { TaxResult } from '../store/types'

interface Props {
  result: TaxResult
}

export function WarningPanel({ result }: Props) {
  if (result.warnings.length === 0) return null

  return (
    <div className="space-y-3">
      <h3 className="text-base font-semibold text-tx-primary flex items-center gap-2">
        <span>⚠️</span> Things to Flag for Your CA / Before Filing
      </h3>
      <p className="text-xs text-tx-muted">These items were detected in your inputs and may need attention.</p>
      <div className="space-y-2">
        {result.warnings.map((warning, i) => (
          <div
            key={i}
            className="bg-warning/10 border border-warning/30 rounded-xl px-4 py-3 text-sm text-tx-secondary flex items-start gap-3"
          >
            <span className="text-warning mt-0.5 flex-shrink-0">⚠</span>
            <span>{warning}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
