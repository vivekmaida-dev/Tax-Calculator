import { useTaxStore } from './store/taxStore'
import { PrivacyBanner } from './components/PrivacyBanner'
import { ExpertModeToggle } from './components/ExpertModeToggle'
import { UploadHub } from './components/UploadHub'
import { SmartQuestionnaire } from './components/SmartQuestionnaire'
import { IncomeSection } from './components/IncomeSection'
import { DeductionsSection } from './components/DeductionsSection'
import { TaxSummary } from './components/TaxSummary'
import { PDFExport } from './components/PDFExport'

type Step = 'upload' | 'income' | 'deductions' | 'results'

const STEP_LABELS: Record<string, string> = {
  upload: 'Upload Docs',
  income: 'Income',
  deductions: 'Deductions',
  results: 'Your Tax',
}

const STEP_ORDER: Step[] = ['upload', 'income', 'deductions', 'results']
const NAV_STEPS: Step[] = ['upload', 'income', 'deductions', 'results']

export default function App() {
  const { step, setStep, inputs, setInputs, compute, result } = useTaxStore()

  function goNext() {
    if (step === 'deductions') {
      compute()
      setStep('results')
    } else {
      const idx = STEP_ORDER.indexOf(step)
      if (idx < STEP_ORDER.length - 1) setStep(STEP_ORDER[idx + 1])
    }
  }

  function goPrev() {
    const idx = STEP_ORDER.indexOf(step)
    if (idx > 0) setStep(STEP_ORDER[idx - 1])
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-bg-primary/95 backdrop-blur border-b border-bg-tertiary">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-brand-teal font-bold text-lg leading-none">Indian Tax Calculator</h1>
            <p className="text-tx-muted text-xs mt-0.5">FY 2025-26 | AY 2026-27</p>
          </div>
          <div className="flex items-center gap-3">
            {result && step === 'results' && (
              <PDFExport result={result} inputs={inputs} />
            )}
            <ExpertModeToggle />
          </div>
        </div>

        {/* Step nav */}
        <div className="max-w-4xl mx-auto px-4 pb-2">
          <div className="flex gap-1">
            {NAV_STEPS.map((s) => {
              const isActive = step === s
              const isDone = STEP_ORDER.indexOf(step) > STEP_ORDER.indexOf(s)
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    if (s === 'results') {
                      if (result) setStep('results')
                      else { compute(); setStep('results') }
                    } else {
                      setStep(s)
                    }
                  }}
                  className={`flex-1 text-xs py-1.5 rounded transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-brand-teal text-white font-medium'
                      : isDone
                      ? 'bg-bg-tertiary text-tx-secondary hover:bg-brand-teal/40'
                      : 'bg-bg-tertiary text-tx-muted hover:bg-brand-teal/20 hover:text-tx-secondary'
                  }`}
                >
                  {STEP_LABELS[s]}
                </button>
              )
            })}
          </div>
        </div>
      </header>

      {/* Privacy banner */}
      <div className="max-w-4xl mx-auto px-4 pt-4">
        <PrivacyBanner />
      </div>

      {/* Main */}
      <main className="max-w-4xl mx-auto px-4 py-6 pb-28">

        {/* Personal info on income step */}
        {step === 'income' && (
          <div className="bg-bg-secondary border border-bg-tertiary rounded-2xl p-6 mb-6">
            <h3 className="text-sm font-semibold text-tx-primary mb-4">Your Details</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-tx-secondary mb-1">Your Name</label>
                <input
                  type="text"
                  value={inputs.name}
                  onChange={(e) => setInputs({ name: e.target.value })}
                  placeholder="Ravi Kumar"
                  className="w-full bg-bg-primary border border-bg-tertiary rounded-lg px-3 py-2.5 text-tx-primary text-sm focus:outline-none focus:border-brand-teal"
                />
              </div>
              <div>
                <label className="block text-xs text-tx-secondary mb-1">Age</label>
                <input
                  type="number"
                  value={inputs.age}
                  min={18}
                  max={100}
                  onChange={(e) => setInputs({ age: Number(e.target.value) })}
                  className="w-full bg-bg-primary border border-bg-tertiary rounded-lg px-3 py-2.5 text-tx-primary text-sm focus:outline-none focus:border-brand-teal"
                />
              </div>
              <div>
                <label className="block text-xs text-tx-secondary mb-1">Employer Type</label>
                <select
                  value={inputs.employerType}
                  onChange={(e) => setInputs({ employerType: e.target.value as 'private' | 'government' })}
                  className="w-full bg-bg-primary border border-bg-tertiary rounded-lg px-3 py-2.5 text-tx-primary text-sm focus:outline-none focus:border-brand-teal"
                >
                  <option value="private">Private</option>
                  <option value="government">Government</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-tx-secondary mb-1">PAN (optional)</label>
                <input
                  type="text"
                  value={inputs.pan}
                  onChange={(e) => setInputs({ pan: e.target.value.toUpperCase() })}
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  className="w-full bg-bg-primary border border-bg-tertiary rounded-lg px-3 py-2.5 text-tx-primary text-sm font-mono focus:outline-none focus:border-brand-teal"
                />
              </div>
            </div>
          </div>
        )}

        {step === 'upload' && <UploadHub />}
        {step === 'income' && <IncomeSection />}
        {step === 'deductions' && <DeductionsSection />}
        {step === 'results' && result && <TaxSummary result={result} />}
        {step === 'results' && !result && (
          <div className="text-center py-16">
            <p className="text-tx-muted mb-4">No calculation yet. Please add your income details first.</p>
            <button
              type="button"
              onClick={() => setStep('income')}
              className="bg-brand-teal text-white rounded-xl px-6 py-3 font-medium"
            >
              Enter Income Details
            </button>
          </div>
        )}
      </main>

      {/* Bottom CTA */}
      {(step === 'income' || step === 'deductions') && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-bg-primary/95 backdrop-blur border-t border-bg-tertiary">
          <div className="max-w-4xl mx-auto px-4 py-3">
            <button
              type="button"
              onClick={goNext}
              className="w-full py-3 bg-brand-teal hover:bg-brand-tealDark text-white rounded-xl font-semibold transition-colors"
            >
              {step === 'income' ? 'Continue to Deductions →' : 'Calculate My Tax →'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
