import {
  STANDARD_DEDUCTION_NEW,
  STANDARD_DEDUCTION_OLD,
  REBATE_87A_NEW_LIMIT,
  REBATE_87A_NEW_MAX,
  REBATE_87A_OLD_LIMIT,
  REBATE_87A_OLD_MAX,
  CESS_RATE,
} from './constants'
import { computeSlabTax } from './slabs'
import { computeTaxWithSurchargeAndCess } from './surcharge'
import { computeAllCapitalGains } from './capitalGains'
import { computeDeductions, getDeductionsLostInNewRegime } from './deductions'
import { computeHRAExemption } from './salary'
import { computeAllHPIncome } from './houseProperty'
import { computeSetOff } from './setOff'
import { computeAdvanceTax } from './advanceTax'
import { generateWarnings } from './warnings'
import type {
  TaxInputs,
  TaxResult,
  RegimeTaxResult,
  TaxRegime,
} from '../store/types'

function compute87ARebate(
  slabTax: number,
  taxableIncome: number,
  regime: TaxRegime
): number {
  if (regime === 'new') {
    if (taxableIncome <= REBATE_87A_NEW_LIMIT) {
      return Math.min(slabTax, REBATE_87A_NEW_MAX)
    }
  } else {
    if (taxableIncome <= REBATE_87A_OLD_LIMIT) {
      return Math.min(slabTax, REBATE_87A_OLD_MAX)
    }
  }
  return 0
}

function computeForRegime(inputs: TaxInputs, regime: TaxRegime): RegimeTaxResult {
  const isNew = regime === 'new'
  const age = inputs.age

  // 1. Salary income
  const salary = inputs.salary
  const hraExemption = computeHRAExemption(salary)
  const grossSalary =
    salary.basic + salary.da + salary.hraReceived + salary.lta +
    salary.bonus + salary.otherAllowances + salary.childEducationAllowance +
    salary.hostelAllowance + salary.mealVoucherMonthly * 12 +
    salary.perquisiteValue + salary.esopPerquisite

  const hraExemptAmount = hraExemption.exemptAmount
  const ltaExempt = salary.lta  // simplified: assume full LTA claimed
  const stdDeduction = isNew ? STANDARD_DEDUCTION_NEW : STANDARD_DEDUCTION_OLD
  const profTax = isNew ? 0 : Math.min(salary.professionalTax, 2500)

  // Additional employer salaries (job changers)
  const additionalGross = inputs.additionalSalaries.reduce((s, e) => s + e.grossSalary, 0)

  const netSalaryIncome = Math.max(
    0,
    grossSalary +
      additionalGross -
      hraExemptAmount -
      ltaExempt -
      stdDeduction -
      profTax
  )

  // 2. House property
  const hp = computeAllHPIncome(inputs.properties, isNew)
  const hpIncome = hp.totalHPIncome
  const hpLoss = hp.setOffThisYear  // already capped at ₹2L

  // 3. Capital gains
  const cgResult = computeAllCapitalGains(inputs.capitalGains)

  // 4. Business income
  const businessGross = inputs.businessIncomes.reduce((s, b) => {
    if (b.type === 'presumptive_44ad') return s + Math.round(((b.turnover ?? 0) * 8) / 100)
    if (b.type === 'presumptive_44ada') return s + Math.round(((b.turnover ?? 0) * 50) / 100)
    if (b.type === 'fo') return s + (b.actualProfit ?? 0)
    if (b.type === 'regular') return s + (b.actualProfit ?? 0)
    return s
  }, 0)

  const intradayIncome = inputs.businessIncomes
    .filter((b) => b.type === 'intraday')
    .reduce((s, b) => s + (b.actualProfit ?? 0), 0)

  // 5. Other income (add debt MF gains as slab income)
  const bankInterest = inputs.bankInterest
  const dividends = inputs.dividendIncome
  const lotteryWinnings = inputs.lotteryWinnings  // flat 30%, not in slab
  const onlineGaming = inputs.onlineGamingWinnings  // flat 30%, not in slab
  const gifts = inputs.giftsFromNonRelatives > 50000 ? inputs.giftsFromNonRelatives : 0
  const agriculturalIncome = inputs.agriculturalIncome
  const taxRefundInterest = inputs.taxRefundInterest
  const otherMisc = inputs.otherIncome + inputs.foreignIncome

  const otherIncome =
    bankInterest + dividends + gifts + taxRefundInterest + otherMisc +
    cgResult.totalSlabAdditions  // debt MF, unlisted STCG at slab

  // 6. Set-off
  const setOffResult = computeSetOff({
    salaryIncome: netSalaryIncome,
    hpIncome,
    hpLoss,
    nonSpeculativeIncome: businessGross,
    nonSpeculativeLoss: 0,
    speculativeIncome: Math.max(0, intradayIncome),
    speculativeLoss: Math.max(0, -intradayIncome),
    stcg: cgResult.equityStcgBefore + cgResult.equityStcgAfter > 0
      ? inputs.capitalGains.reduce((s, e) => s + Math.max(0, e.saleValue - e.purchaseCost), 0)
      : 0,
    ltcg: 0,
    stcl: 0,
    ltcl: 0,
    otherIncome,
    previousLosses: inputs.carryForwardLosses,
    isNewRegime: isNew,
  })

  // 7. Deductions
  const basicDA = salary.basic + salary.da
  const deductionResult = computeDeductions(
    inputs.deductions,
    regime,
    age,
    inputs.employerType,
    basicDA,
    setOffResult.totalIncome
  )

  // Agricultural income partial integration
  const agriIncome = agriculturalIncome
  let agriTaxReduction = 0
  if (agriIncome > 5000) {
    const { tax: taxWithAgri } = computeSlabTax(setOffResult.salaryIncome + agriIncome, regime, age)
    const { tax: taxOnAgriAlone } = computeSlabTax(agriIncome, regime, age)
    agriTaxReduction = taxWithAgri - taxOnAgriAlone
  }

  // 8. Taxable income (for slab computation)
  const grossTotalIncome =
    setOffResult.salaryIncome + setOffResult.hpIncome + setOffResult.businessIncome +
    setOffResult.otherIncome

  const taxableIncomeForSlab = Math.max(0, grossTotalIncome - deductionResult.total)

  // 9. Slab tax
  const { tax: slabTax, breakdown } = computeSlabTax(taxableIncomeForSlab, regime, age)

  // Special income taxes (at flat rates, outside slab)
  const lotteryTax = Math.round((lotteryWinnings * 30) / 100)
  const gamingTax = Math.round((onlineGaming * 30) / 100)

  const totalSlabTax = slabTax + agriTaxReduction

  // 10. Rebate 87A — only on slab tax, NOT on capital gains tax
  const rebate = compute87ARebate(totalSlabTax, taxableIncomeForSlab, regime)
  const slabTaxAfterRebate = Math.max(0, totalSlabTax - rebate)

  // 11. Add capital gains tax (not subject to 87A)
  const cgTax = cgResult.totalCGTax + lotteryTax + gamingTax
  const vdaTax = cgResult.vdaTax

  const totalBeforeRebate = totalSlabTax + cgTax
  const taxAfterRebate = slabTaxAfterRebate + cgTax

  // 12. Surcharge + cess on (slab tax after rebate + CG tax)
  // Surcharge is computed on the total income including CG for bracket determination
  const totalIncomeForSurcharge =
    taxableIncomeForSlab +
    cgResult.equityStcgBefore / 0.15 +
    cgResult.equityStcgAfter / 0.2 +
    lotteryWinnings + onlineGaming

  const { surcharge, marginalRelief, cess, totalTax } = computeTaxWithSurchargeAndCess(
    taxAfterRebate,
    totalIncomeForSurcharge,
    regime,
    age
  )

  const effectiveRate =
    grossTotalIncome > 0 ? parseFloat(((totalTax / grossTotalIncome) * 100).toFixed(2)) : 0

  const deductionsLost = isNew ? [] : getDeductionsLostInNewRegime(deductionResult.details)

  return {
    regime,
    grossTotalIncome,
    totalDeductions: deductionResult.total,
    taxableIncome: taxableIncomeForSlab,
    slabTax: totalSlabTax,
    slabBreakdown: breakdown,
    capitalGainsTax: cgTax,
    totalBeforeRebate,
    rebate87A: rebate,
    taxAfterRebate,
    surcharge,
    marginalRelief,
    cess,
    totalTax,
    effectiveRate,
    deductionsLostInNewRegime: deductionsLost,
  }
}

export function computeTax(inputs: TaxInputs): TaxResult {
  const newRegime = computeForRegime(inputs, 'new')
  const oldRegime = computeForRegime(inputs, 'old')

  const recommendedRegime: TaxRegime =
    newRegime.totalTax <= oldRegime.totalTax ? 'new' : 'old'

  const saving = Math.abs(newRegime.totalTax - oldRegime.totalTax)
  const recommendationReason =
    recommendedRegime === 'new'
      ? `New tax system saves you ₹${saving.toLocaleString('en-IN')} — lower rates outweigh the deductions you lose.`
      : `Old tax system saves you ₹${saving.toLocaleString('en-IN')} — your deductions (home loan, HRA, 80C investments) reduce your tax more than the lower new-regime rates.`

  // TDS totals
  const tdsTotal = inputs.tdsEntries.reduce((s, t) => s + t.amount, 0)
  const additionalTDS = inputs.additionalSalaries.reduce((s, e) => s + e.tdsDeducted, 0)
  const totalTDSPaid = tdsTotal + additionalTDS

  const advTaxPaidTotal = inputs.advanceTaxPaid.reduce((s, p) => s + p.amount, 0)
  const totalTaxPaid = totalTDSPaid + advTaxPaidTotal

  const chosenTax =
    inputs.preferredRegime === 'old' ? oldRegime.totalTax : newRegime.totalTax

  const balanceTax = Math.max(0, chosenTax - totalTaxPaid)
  const refundDue = Math.max(0, totalTaxPaid - chosenTax)

  // Advance tax
  const isSenior = inputs.age >= 60
  const hasBusinessIncome = inputs.businessIncomes.length > 0
  const advTax = computeAdvanceTax({
    totalTax: chosenTax,
    tdsTotal: totalTDSPaid,
    advanceTaxPaid: inputs.advanceTaxPaid,
    isSeniorCitizen: isSenior,
    hasBusinessIncome,
  })

  // Warnings
  const tdsFrom16 = inputs.tdsEntries.find((t) => t.category === 'salary')?.amount ?? 0
  const warnings = generateWarnings(inputs, tdsFrom16, tdsFrom16)

  // What-if opportunities
  const whatIfOpportunities = computeWhatIf(inputs, recommendedRegime)

  return {
    newRegime,
    oldRegime,
    recommendedRegime,
    recommendationReason,
    tdsTotal: totalTDSPaid,
    advanceTaxTotal: advTaxPaidTotal,
    totalTaxPaid,
    balanceTax,
    refundDue,
    advanceTaxRequired: advTax.required,
    advanceTaxSchedule: advTax.schedule.map((s) => ({
      byDate: s.byDate,
      amount: s.dueAmount,
      interest234C: s.interest234C,
    })),
    interest234A: 0,
    interest234B: advTax.total234B,
    warnings,
    whatIfOpportunities,
  }
}

function computeWhatIf(
  inputs: TaxInputs,
  regime: TaxRegime
): TaxResult['whatIfOpportunities'] {
  const opportunities = []
  const isNew = regime === 'new'

  if (!isNew) {
    const used80C =
      (inputs.deductions.sec80C ?? 0) +
      (inputs.deductions.sec80CCC ?? 0) +
      (inputs.deductions.sec80CCD1 ?? 0)
    const remaining = Math.max(0, 150000 - used80C)
    if (remaining > 0) {
      const taxRate = 0.3  // approximate
      opportunities.push({
        section: '80C',
        label: 'Invest more in 80C (PF, PPF, ELSS)',
        description: `You have ₹${remaining.toLocaleString('en-IN')} left in your 80C limit. Investing this saves tax.`,
        currentAmount: used80C,
        maxAmount: 150000,
        taxSaving: Math.round(remaining * taxRate),
      })
    }

    const used80CCD1B = inputs.deductions.sec80CCD1B ?? 0
    if (used80CCD1B < 50000) {
      const remaining1B = 50000 - used80CCD1B
      opportunities.push({
        section: '80CCD(1B)',
        label: 'Contribute to NPS (extra ₹50,000 over 80C)',
        description: `NPS has a separate ₹50,000 deduction over and above your 80C limit. You've used ₹${used80CCD1B.toLocaleString('en-IN')}.`,
        currentAmount: used80CCD1B,
        maxAmount: 50000,
        taxSaving: Math.round(remaining1B * 0.3),
      })
    }

    const used80D = (inputs.deductions.sec80D_self ?? 0) + (inputs.deductions.sec80D_parents ?? 0)
    if (used80D < 50000) {
      opportunities.push({
        section: '80D',
        label: 'Buy health insurance for yourself and parents',
        description: 'Health insurance premiums save tax while protecting your family.',
        currentAmount: used80D,
        maxAmount: inputs.deductions.parentsAge60Plus ? 75000 : 50000,
        taxSaving: Math.round((50000 - used80D) * 0.3),
      })
    }
  }

  return opportunities
}
