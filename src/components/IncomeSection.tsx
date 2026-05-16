import { useRef, useState } from 'react'
import { useTaxStore } from '../store/taxStore'
import { CurrencyInput } from './CurrencyInput'
import { LabelWithTooltip } from './JargonTooltip'
import { Card } from './Card'

export function IncomeSection() {
  const { inputs, setInputs, setSalary } = useTaxStore()
  const s = inputs.salary
  const fileRef = useRef<HTMLInputElement>(null)
  const [extracting, setExtracting] = useState(false)
  const [extracted, setExtracted] = useState(false)

  async function handleDoc(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setExtracting(true)
    try {
      const text = await file.text().catch(() => '')
      const clean = text.replace(/,/g, '')
      const ctcMatch = clean.match(/(?:total\s*ctc|annual\s*ctc|cost\s*to\s*company)[^\d]*(\d{4,8})/i)
      const basicMatch = clean.match(/(?:basic\s*salary|basic\s*pay)[^\d]*(\d{4,8})/i)
      const hraMatch = clean.match(/(?:house\s*rent\s*allowance|hra)[^\d]*(\d{3,7})/i)
      const ctc = ctcMatch ? Number(ctcMatch[1]) : 0
      const basic = basicMatch ? Number(basicMatch[1]) : 0
      const hra = hraMatch ? Number(hraMatch[1]) : 0
      if (ctc > 10000 || basic > 10000) {
        setSalary({
          basic: basic > 0 ? basic : Math.round(ctc * 0.4),
          hraReceived: hra > 0 ? hra * 12 : Math.round((basic || ctc * 0.4) * 0.4),
          bonus: Math.round(ctc * 0.1),
          otherAllowances: Math.round(ctc * 0.3),
        })
        setExtracted(true)
      }
    } finally {
      setExtracting(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-tx-primary flex items-center gap-2">
            <span>💼</span> Salary Income
          </h3>
          <div>
            <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.txt" className="hidden" onChange={handleDoc} />
            {extracted ? (
              <button type="button" onClick={() => { setExtracted(false); if (fileRef.current) fileRef.current.value = '' }} className="flex items-center gap-1 text-xs text-success border border-success/30 bg-success/10 px-2.5 py-1.5 rounded-lg">
                ✓ Extracted · Re-upload
              </button>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()} disabled={extracting} className="flex items-center gap-1.5 text-xs text-tx-muted border border-bg-tertiary hover:border-brand-teal hover:text-tx-primary px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-50">
                {extracting ? (
                  <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>
                ) : (
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
                )}
                Upload salary slip / offer letter
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <LabelWithTooltip label="Basic Salary (Annual)" termKey="gross_total_income" />
            <CurrencyInput
              value={s.basic || ''}
              placeholder="600000"
              onChange={(e) => setSalary({ basic: Number(e.target.value) })}
            />
          </div>
          <div>
            <LabelWithTooltip label="Dearness Allowance (DA)" />
            <CurrencyInput
              value={s.da || ''}
              placeholder="0"
              onChange={(e) => setSalary({ da: Number(e.target.value) })}
            />
          </div>
          <div>
            <LabelWithTooltip label="House Rent Allowance (HRA received)" termKey="hra" />
            <CurrencyInput
              value={s.hraReceived || ''}
              placeholder="0"
              onChange={(e) => setSalary({ hraReceived: Number(e.target.value) })}
            />
          </div>
          <div>
            <LabelWithTooltip label="Rent Paid (Annual)" termKey="hra" />
            <CurrencyInput
              value={s.rentPaid || ''}
              placeholder="0"
              helpText="How much rent do you actually pay?"
              onChange={(e) => setSalary({ rentPaid: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-tx-secondary mb-1">City</label>
            <select
              value={s.city}
              onChange={(e) => {
                const city = e.target.value
                const isMetro = ['Mumbai', 'Delhi NCR', 'Kolkata', 'Chennai'].includes(city)
                setSalary({ city, isMetroCity: isMetro })
              }}
              className="w-full bg-bg-primary border border-bg-tertiary rounded-lg px-4 py-3 text-tx-primary text-sm focus:outline-none focus:border-brand-teal"
            >
              <option value="">Select city…</option>
              <option value="Mumbai">Mumbai (Metro)</option>
              <option value="Delhi NCR">Delhi NCR (Metro)</option>
              <option value="Kolkata">Kolkata (Metro)</option>
              <option value="Chennai">Chennai (Metro)</option>
              <option value="Bengaluru">Bengaluru (Non-Metro)</option>
              <option value="Hyderabad">Hyderabad (Non-Metro)</option>
              <option value="Pune">Pune (Non-Metro)</option>
              <option value="Ahmedabad">Ahmedabad (Non-Metro)</option>
              <option value="Other">Other City</option>
            </select>
          </div>
          <div>
            <LabelWithTooltip label="LTA (Leave Travel Allowance)" />
            <CurrencyInput
              value={s.lta || ''}
              placeholder="0"
              onChange={(e) => setSalary({ lta: Number(e.target.value) })}
            />
          </div>
          <div>
            <LabelWithTooltip label="Bonus & Performance Pay" />
            <CurrencyInput
              value={s.bonus || ''}
              placeholder="0"
              onChange={(e) => setSalary({ bonus: Number(e.target.value) })}
            />
          </div>
          <div>
            <LabelWithTooltip label="Other Allowances" />
            <CurrencyInput
              value={s.otherAllowances || ''}
              placeholder="0"
              onChange={(e) => setSalary({ otherAllowances: Number(e.target.value) })}
            />
          </div>
          <div>
            <LabelWithTooltip label="Perquisites (company car, ESOP, etc.)" termKey="gross_total_income" />
            <CurrencyInput
              value={s.perquisiteValue || ''}
              placeholder="0"
              onChange={(e) => setSalary({ perquisiteValue: Number(e.target.value) })}
            />
          </div>
          <div>
            <LabelWithTooltip label="Employer NPS Contribution (80CCD-2)" termKey="80c" />
            <CurrencyInput
              value={s.employerNpsContribution || ''}
              placeholder="0"
              helpText="Available even in new tax regime"
              onChange={(e) => {
                const val = Number(e.target.value)
                setSalary({ employerNpsContribution: val })
                setInputs({ deductions: { ...inputs.deductions, sec80CCD2: val } })
              }}
            />
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-tx-primary mb-4 flex items-center gap-2">
          <span>🏦</span> Bank & Investment Income
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput
            label="Savings Bank Interest"
            value={inputs.bankInterest || ''}
            helpText="Total interest from all savings accounts"
            onChange={(e) => setInputs({ bankInterest: Number(e.target.value) })}
          />
          <CurrencyInput
            label="Dividend Income"
            value={inputs.dividendIncome || ''}
            helpText="From shares and mutual funds"
            onChange={(e) => setInputs({ dividendIncome: Number(e.target.value) })}
          />
          <CurrencyInput
            label="Agricultural Income"
            value={inputs.agriculturalIncome || ''}
            helpText="Farm income — exempt but may affect your tax rate"
            onChange={(e) => setInputs({ agriculturalIncome: Number(e.target.value) })}
          />
          <CurrencyInput
            label="Other Income"
            value={inputs.otherIncome || ''}
            placeholder="0"
            onChange={(e) => setInputs({ otherIncome: Number(e.target.value) })}
          />
          <CurrencyInput
            label="Gifts from Non-Family Members"
            value={inputs.giftsFromNonRelatives || ''}
            helpText="Taxable if total > ₹50,000 in the year"
            onChange={(e) => setInputs({ giftsFromNonRelatives: Number(e.target.value) })}
          />
          <CurrencyInput
            label="Online Gaming Winnings (Dream11, MPL, etc.)"
            value={inputs.onlineGamingWinnings || ''}
            helpText="Taxed at flat 30%"
            onChange={(e) => setInputs({ onlineGamingWinnings: Number(e.target.value) })}
          />
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold text-tx-primary mb-4 flex items-center gap-2">
          <span>💳</span> TDS Already Deducted
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CurrencyInput
            label="TDS deducted by your employer (from salary)"
            value={inputs.tdsEntries.find(t => t.category === 'salary')?.amount || ''}
            helpText="From your Form 16 or salary slips"
            onChange={(e) => {
              const amount = Number(e.target.value)
              const existing = inputs.tdsEntries.filter(t => t.category !== 'salary')
              setInputs({
                tdsEntries: amount > 0
                  ? [...existing, { payerName: 'Employer', amount, category: 'salary' }]
                  : existing
              })
            }}
          />
          <CurrencyInput
            label="TDS on bank interest / FDs"
            value={inputs.tdsEntries.find(t => t.category === 'bank_interest')?.amount || ''}
            onChange={(e) => {
              const amount = Number(e.target.value)
              const existing = inputs.tdsEntries.filter(t => t.category !== 'bank_interest')
              setInputs({
                tdsEntries: amount > 0
                  ? [...existing, { payerName: 'Bank', amount, category: 'bank_interest' }]
                  : existing
              })
            }}
          />
          <CurrencyInput
            label="Advance Tax Paid (if any)"
            value={inputs.advanceTaxPaid[0]?.amount || ''}
            helpText="Tax you paid directly to the government in installments"
            onChange={(e) => {
              const amount = Number(e.target.value)
              setInputs({
                advanceTaxPaid: amount > 0 ? [{ date: new Date().toISOString(), amount }] : []
              })
            }}
          />
        </div>
      </Card>
    </div>
  )
}
