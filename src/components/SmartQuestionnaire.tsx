import { useState, useRef } from 'react'
import { useTaxStore } from '../store/taxStore'
import { CurrencyInput } from './CurrencyInput'

interface Question {
  id: string
  text: string
  subText?: string
  type: 'yesno' | 'number' | 'select'
  options?: { label: string; value: string }[]
  followUp?: string[]
  fieldPath?: string
}

const QUESTIONS: Question[] = [
  {
    id: 'has_salary',
    text: 'Do you work for a company and get a monthly salary?',
    type: 'yesno',
    followUp: ['basic', 'hra_received', 'rent_paid'],
  },
  {
    id: 'has_hra',
    text: 'Does your salary include House Rent Allowance (money specifically for your rent)?',
    subText: 'HRA is a component in your salary slip — different from your basic pay.',
    type: 'yesno',
  },
  {
    id: 'pays_rent',
    text: 'Do you actually pay rent for your home?',
    subText: 'If yes, part of your HRA becomes completely tax-free.',
    type: 'yesno',
  },
  {
    id: 'has_investments',
    text: 'Did you invest in PF, PPF, ELSS mutual funds, LIC policy, or pay home loan EMI this year?',
    subText: 'These reduce your tax through 80C. PF is auto-deducted from salary — it\'s on your salary slip.',
    type: 'yesno',
    followUp: ['sec80C'],
  },
  {
    id: 'has_health_insurance',
    text: 'Do you have health insurance for yourself or your family?',
    subText: 'Health insurance premiums save you tax through 80D.',
    type: 'yesno',
    followUp: ['sec80D'],
  },
  {
    id: 'has_capital_gains',
    text: 'Did you sell any stocks, mutual funds, property, gold, or crypto this year?',
    subText: 'Profits from selling investments are taxed separately.',
    type: 'yesno',
  },
  {
    id: 'has_business',
    text: 'Do you do any freelancing, consulting, or other work apart from your main job?',
    type: 'yesno',
  },
  {
    id: 'has_property',
    text: 'Do you own any property that earns you rent?',
    type: 'yesno',
  },
  {
    id: 'has_home_loan',
    text: 'Do you have a home loan?',
    subText: 'Home loan interest can save you up to ₹2 lakh in tax per year.',
    type: 'yesno',
  },
  {
    id: 'has_nps',
    text: 'Do you contribute to NPS (National Pension Scheme)?',
    subText: 'NPS gives you an extra ₹50,000 deduction over and above your other investments.',
    type: 'yesno',
  },
  {
    id: 'has_crypto',
    text: 'Did you earn from any crypto, NFTs, or online gaming (Dream11, MPL)?',
    subText: 'These are taxed at a flat 30% — no deductions allowed.',
    type: 'yesno',
  },
  {
    id: 'age_check',
    text: 'Are you 60 years old or older?',
    subText: 'Senior citizens get a higher basic tax exemption.',
    type: 'yesno',
  },
]

export function SmartQuestionnaire() {
  const { inputs, setInputs, setSalary, setStep, compute } = useTaxStore()
  const [answers, setAnswers] = useState<Record<string, boolean | number | string>>({})
  const [currentQ, setCurrentQ] = useState(0)
  const [showSalaryForm, setShowSalaryForm] = useState(false)
  const [salaryInputMode, setSalaryInputMode] = useState<'upload' | 'manual'>('upload')
  const [extracting, setExtracting] = useState(false)
  const [extracted, setExtracted] = useState(false)
  const salaryFileRef = useRef<HTMLInputElement>(null)
  const [showInvestForm, setShowInvestForm] = useState(false)
  const [pfInputMode, setPfInputMode] = useState<'upload' | 'manual'>('upload')
  const [pfExtracting, setPfExtracting] = useState(false)
  const [pfExtracted, setPfExtracted] = useState(false)
  const pfFileRef = useRef<HTMLInputElement>(null)

  const question = QUESTIONS[currentQ]

  function answer(value: boolean) {
    const newAnswers = { ...answers, [question.id]: value }
    setAnswers(newAnswers)

    if (question.id === 'has_salary' && value) setShowSalaryForm(true)
    if (question.id === 'has_investments' && value) setShowInvestForm(true)
    if (question.id === 'age_check' && value) setInputs({ age: 65 })
    if (question.id === 'has_crypto') setInputs({ hasVDA: value })
    if (question.id === 'has_capital_gains') {
      if (value) setInputs({ capitalGains: inputs.capitalGains })
    }

    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1)
    } else {
      // Done with questions
      compute()
      setStep('results')
    }
  }

  async function handleSalaryDoc(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setExtracting(true)
    try {
      const text = await file.text().catch(() => '')
      // Try to extract CTC / salary figures via regex
      const clean = text.replace(/,/g, '')
      const ctcMatch = clean.match(/(?:total\s*ctc|annual\s*ctc|cost\s*to\s*company)[^\d]*(\d{4,8})/i)
      const basicMatch = clean.match(/(?:basic\s*salary|basic\s*pay)[^\d]*(\d{4,8})/i)
      const ctc = ctcMatch ? Number(ctcMatch[1]) : 0
      const basic = basicMatch ? Number(basicMatch[1]) : 0
      if (ctc > 10000) {
        setSalary({
          basic: basic > 0 ? basic : Math.round(ctc * 0.4),
          hraReceived: Math.round(ctc * 0.2),
          bonus: Math.round(ctc * 0.1),
          otherAllowances: Math.round(ctc * 0.3),
        })
        setExtracted(true)
      } else if (basic > 10000) {
        setSalary({ basic })
        setExtracted(true)
      } else {
        // Couldn't extract — fall back to manual
        setSalaryInputMode('manual')
      }
    } finally {
      setExtracting(false)
    }
  }

  async function handlePfDoc(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPfExtracting(true)
    try {
      const text = await file.text().catch(() => '')
      const clean = text.replace(/,/g, '')
      const pfMatch = clean.match(/(?:employee\s*pf|epf|provident\s*fund)[^\d]*(\d{3,7})/i)
      const pf = pfMatch ? Number(pfMatch[1]) * (pfMatch[1].length <= 4 ? 12 : 1) : 0
      if (pf > 0) {
        setInputs({ deductions: { ...inputs.deductions, sec80C: Math.min(pf, 150000) } })
        setPfExtracted(true)
      } else {
        setPfInputMode('manual')
      }
    } finally {
      setPfExtracting(false)
    }
  }

  const progress = Math.round(((currentQ + 1) / QUESTIONS.length) * 100)

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between text-xs text-tx-muted mb-2">
          <span>Question {currentQ + 1} of {QUESTIONS.length}</span>
          <span>{progress}% complete</span>
        </div>
        <div className="h-2 bg-bg-tertiary rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-teal rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className="bg-bg-secondary border border-bg-tertiary rounded-2xl p-8 mb-4">
        <h2 className="text-xl font-semibold text-tx-primary mb-2">{question.text}</h2>
        {question.subText && (
          <p className="text-sm text-tx-secondary mb-6">{question.subText}</p>
        )}

        {question.type === 'yesno' && (
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => answer(true)}
              className="flex-1 py-4 rounded-xl bg-bg-tertiary hover:bg-brand-teal hover:text-white text-tx-primary font-medium transition-all text-lg"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => answer(false)}
              className="flex-1 py-4 rounded-xl bg-bg-tertiary hover:bg-bg-primary text-tx-primary font-medium transition-all text-lg"
            >
              No
            </button>
          </div>
        )}
      </div>

      {/* Salary quick-fill */}
      {showSalaryForm && currentQ <= 2 && (
        <div className="bg-bg-secondary border border-bg-tertiary rounded-2xl p-6 mb-4 space-y-4">
          <h3 className="font-semibold text-tx-primary">What's your annual salary?</h3>

          {salaryInputMode === 'upload' && !extracted && (
            <div>
              <input
                ref={salaryFileRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.txt"
                className="hidden"
                onChange={handleSalaryDoc}
              />
              <button
                type="button"
                onClick={() => salaryFileRef.current?.click()}
                disabled={extracting}
                className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-bg-tertiary hover:border-brand-teal rounded-xl py-4 text-sm text-tx-secondary hover:text-tx-primary transition-colors disabled:opacity-50"
              >
                {extracting ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>
                    Reading document…
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
                    Upload salary slip or offer letter
                  </>
                )}
              </button>
              <p className="text-center text-xs text-tx-muted mt-2">
                We'll read the numbers automatically — nothing is uploaded anywhere
              </p>
              <button
                type="button"
                onClick={() => setSalaryInputMode('manual')}
                className="w-full text-center text-xs text-tx-muted hover:text-tx-primary mt-2 transition-colors"
              >
                Enter manually instead →
              </button>
            </div>
          )}

          {extracted && (
            <div className="bg-success/10 border border-success/30 rounded-xl p-3 flex items-start gap-2">
              <span className="text-success text-base">✓</span>
              <div>
                <p className="text-success text-sm font-medium">Salary details extracted</p>
                <p className="text-tx-muted text-xs mt-0.5">
                  Basic: ₹{(inputs.salary.basic || 0).toLocaleString('en-IN')} &nbsp;·&nbsp; You can fine-tune on the Income page
                </p>
              </div>
              <button type="button" onClick={() => { setExtracted(false); setSalaryInputMode('manual') }} className="ml-auto text-xs text-tx-muted hover:text-tx-primary">Edit</button>
            </div>
          )}

          {salaryInputMode === 'manual' && !extracted && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <CurrencyInput
                  label="Basic Salary / yr"
                  placeholder="600000"
                  helpText="Fixed base pay on your payslip"
                  defaultValue={inputs.salary.basic || ''}
                  onChange={(e) => setSalary({ basic: Number(e.target.value) })}
                />
                <CurrencyInput
                  label="Total CTC / yr"
                  placeholder="1200000"
                  helpText="Full package incl. all allowances"
                  onChange={(e) => {
                    const ctc = Number(e.target.value)
                    if (ctc > 0) {
                      setSalary({
                        basic: Math.round(ctc * 0.4),
                        da: 0,
                        hraReceived: Math.round(ctc * 0.2),
                        bonus: Math.round(ctc * 0.1),
                        otherAllowances: Math.round(ctc * 0.3),
                      })
                    }
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => setSalaryInputMode('upload')}
                className="text-xs text-tx-muted hover:text-tx-primary transition-colors"
              >
                ← Upload document instead
              </button>
            </div>
          )}
        </div>
      )}

      {/* PF / 80C quick-fill */}
      {showInvestForm && (
        <div className="bg-bg-secondary border border-bg-tertiary rounded-2xl p-6 mb-4 space-y-4">
          <div>
            <h3 className="font-semibold text-tx-primary">Your PF deduction</h3>
            <p className="text-tx-muted text-xs mt-1">PF is deducted from your salary every month — it's listed on your salary slip as "Employee PF".</p>
          </div>

          {pfInputMode === 'upload' && !pfExtracted && (
            <div>
              <input ref={pfFileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.txt" className="hidden" onChange={handlePfDoc} />
              <button
                type="button"
                onClick={() => pfFileRef.current?.click()}
                disabled={pfExtracting}
                className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-bg-tertiary hover:border-brand-teal rounded-xl py-4 text-sm text-tx-secondary hover:text-tx-primary transition-colors disabled:opacity-50"
              >
                {pfExtracting ? (
                  <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>Reading…</>
                ) : (
                  <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>Upload salary slip to read PF</>
                )}
              </button>
              <p className="text-center text-xs text-tx-muted mt-2">Nothing is uploaded anywhere — processed locally</p>
              <button type="button" onClick={() => setPfInputMode('manual')} className="w-full text-center text-xs text-tx-muted hover:text-tx-primary mt-2 transition-colors">
                Enter manually instead →
              </button>
            </div>
          )}

          {pfExtracted && (
            <div className="bg-success/10 border border-success/30 rounded-xl p-3 flex items-start gap-2">
              <span className="text-success text-base">✓</span>
              <div>
                <p className="text-success text-sm font-medium">PF contribution read from salary slip</p>
                <p className="text-tx-muted text-xs mt-0.5">80C: ₹{(inputs.deductions.sec80C || 0).toLocaleString('en-IN')} &nbsp;·&nbsp; You can adjust this on the Deductions page</p>
              </div>
              <button type="button" onClick={() => { setPfExtracted(false); setPfInputMode('manual') }} className="ml-auto text-xs text-tx-muted hover:text-tx-primary">Edit</button>
            </div>
          )}

          {pfInputMode === 'manual' && !pfExtracted && (
            <div className="space-y-3">
              <CurrencyInput
                label="Employee PF (annual)"
                placeholder="21600"
                helpText="12% of basic salary × 12 months"
                defaultValue={inputs.deductions.sec80C || ''}
                onChange={(e) => setInputs({ deductions: { ...inputs.deductions, sec80C: Number(e.target.value) } })}
              />
              <button type="button" onClick={() => setPfInputMode('upload')} className="text-xs text-tx-muted hover:text-tx-primary transition-colors">
                ← Upload salary slip instead
              </button>
            </div>
          )}
        </div>
      )}

      {/* Skip to detailed form */}
      <div className="flex justify-between items-center text-sm text-tx-muted">
        <button
          type="button"
          onClick={() => currentQ > 0 && setCurrentQ(currentQ - 1)}
          disabled={currentQ === 0}
          className="hover:text-tx-primary transition-colors disabled:opacity-30"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={() => setStep('income')}
          className="hover:text-brand-teal transition-colors"
        >
          Switch to detailed form →
        </button>
      </div>
    </div>
  )
}
