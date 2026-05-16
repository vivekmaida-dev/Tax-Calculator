import { forwardRef } from 'react'

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helpText?: string
  error?: string
}

export const CurrencyInput = forwardRef<HTMLInputElement, Props>(
  ({ label, helpText, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-tx-secondary mb-1">{label}</label>
        )}
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-tx-muted font-mono text-sm">₹</span>
          <input
            ref={ref}
            type="number"
            min="0"
            step="1"
            className={`w-full bg-bg-primary border border-bg-tertiary rounded-lg pl-8 pr-4 py-3 text-tx-primary font-mono text-sm focus:outline-none focus:border-brand-teal transition-colors placeholder:text-tx-muted ${error ? 'border-danger' : ''} ${className}`}
            {...props}
          />
        </div>
        {helpText && !error && (
          <p className="mt-1 text-xs text-tx-muted">{helpText}</p>
        )}
        {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      </div>
    )
  }
)
CurrencyInput.displayName = 'CurrencyInput'
