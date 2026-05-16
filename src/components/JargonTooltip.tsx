import { useState } from 'react'
import { JARGON_MAP } from '../lib/jargonMap'
import { formatINR } from '../lib/formatters'

interface Props {
  termKey: string
  children?: React.ReactNode
}

export function JargonTooltip({ termKey, children }: Props) {
  const [open, setOpen] = useState(false)
  const entry = JARGON_MAP[termKey]
  if (!entry) return <>{children}</>

  return (
    <span className="relative inline-flex items-center gap-1">
      {children}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-bg-tertiary text-tx-secondary text-[10px] font-bold hover:bg-brand-teal hover:text-white transition-colors"
        aria-label={`What is ${entry.plainEnglish}?`}
      >
        ?
      </button>
      {open && (
        <div
          className="absolute z-50 bottom-full left-0 mb-2 w-72 bg-bg-secondary border border-bg-tertiary rounded-xl p-4 shadow-xl text-left"
          role="tooltip"
        >
          <button
            type="button"
            className="absolute top-2 right-3 text-tx-muted hover:text-tx-primary text-lg"
            onClick={() => setOpen(false)}
          >
            ×
          </button>
          <p className="text-brand-teal font-semibold text-sm mb-2">{entry.plainEnglish}</p>
          <p className="text-tx-secondary text-xs mb-1"><span className="text-tx-primary font-medium">What it is:</span> {entry.whatItIs}</p>
          <p className="text-tx-secondary text-xs mb-1"><span className="text-tx-primary font-medium">Why it matters:</span> {entry.whyItMatters}</p>
          <p className="text-tx-secondary text-xs"><span className="text-tx-primary font-medium">Example:</span> {entry.example}</p>
        </div>
      )}
    </span>
  )
}

interface LabelWithTooltipProps {
  label: string
  termKey?: string
  required?: boolean
}

export function LabelWithTooltip({ label, termKey, required }: LabelWithTooltipProps) {
  return (
    <label className="block text-sm font-medium text-tx-secondary mb-1">
      {termKey ? (
        <JargonTooltip termKey={termKey}>
          {label}
        </JargonTooltip>
      ) : label}
      {required && <span className="text-danger ml-1">*</span>}
    </label>
  )
}
