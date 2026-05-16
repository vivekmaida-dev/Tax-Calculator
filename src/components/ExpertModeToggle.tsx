import { useTaxStore } from '../store/taxStore'

export function ExpertModeToggle() {
  const { expertMode, setExpertMode } = useTaxStore()

  return (
    <button
      type="button"
      onClick={() => setExpertMode(!expertMode)}
      title={expertMode ? 'Expert Mode ON — click to disable' : 'Expert Mode — show advanced fields'}
      className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
        expertMode
          ? 'bg-brand-teal/20 border-brand-teal text-brand-teal'
          : 'bg-transparent border-bg-tertiary text-tx-muted hover:border-brand-teal hover:text-tx-primary'
      }`}
    >
      <span className="text-sm leading-none">{expertMode ? '🔬' : '✨'}</span>
      <span>{expertMode ? 'Expert' : 'Expert'}</span>
    </button>
  )
}
