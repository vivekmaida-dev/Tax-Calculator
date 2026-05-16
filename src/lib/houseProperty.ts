import { HP_SELF_OCCUPIED_INTEREST_LIMIT, HP_STANDARD_DEDUCTION_RATE } from './constants'
import type { PropertyIncome } from '../store/types'

export interface HPIncomeResult {
  id: string
  type: PropertyIncome['type']
  grossAnnualValue: number
  municipalTaxDeduction: number
  netAnnualValue: number
  standardDeduction: number
  interestOnLoan: number
  preConstructionInstallment: number
  annualValue: number
  loss: number
  setOffThisYear: number
  carriedForward: number
}

export function computeHPIncome(property: PropertyIncome, isNewRegime: boolean): HPIncomeResult {
  let grossAnnualValue = 0

  if (property.type === 'self_occupied') {
    grossAnnualValue = 0
  } else if (property.type === 'let_out') {
    grossAnnualValue = property.annualRentReceived ?? 0
  } else {
    // deemed let-out: higher of municipal valuation or fair rent
    grossAnnualValue = Math.max(
      property.municipalValue ?? 0,
      property.fairRent ?? 0
    )
  }

  // Deduct unrealized rent
  const nav = grossAnnualValue - property.municipalTaxesPaid

  // Standard deduction: 30% of NAV (old regime only for self-occupied = 0 NAV)
  const standardDeduction = isNewRegime ? 0 : Math.round((nav * HP_STANDARD_DEDUCTION_RATE) / 100)

  // Pre-construction interest: divide total into 5 equal installments
  const preConstructionInstallment = property.preConstructionInterestTotal
    ? Math.round(property.preConstructionInterestTotal / 5)
    : 0

  const totalInterest = property.homeLoanInterest + preConstructionInstallment

  // Cap interest for self-occupied
  const interestDeduction =
    property.type === 'self_occupied'
      ? Math.min(totalInterest, HP_SELF_OCCUPIED_INTEREST_LIMIT)
      : totalInterest

  const annualValue = nav - standardDeduction - interestDeduction

  const loss = annualValue < 0 ? Math.abs(annualValue) : 0
  const setOffThisYear = Math.min(loss, 200000)
  const carriedForward = loss - setOffThisYear

  return {
    id: property.id,
    type: property.type,
    grossAnnualValue,
    municipalTaxDeduction: property.municipalTaxesPaid,
    netAnnualValue: nav,
    standardDeduction,
    interestOnLoan: interestDeduction,
    preConstructionInstallment,
    annualValue,
    loss,
    setOffThisYear,
    carriedForward,
  }
}

export function computeAllHPIncome(
  properties: PropertyIncome[],
  isNewRegime: boolean
): {
  totalHPIncome: number
  totalHPLoss: number
  setOffThisYear: number
  carriedForward: number
  details: HPIncomeResult[]
} {
  const details = properties.map((p) => computeHPIncome(p, isNewRegime))

  const totalHPIncome = details.reduce((s, d) => s + Math.max(0, d.annualValue), 0)
  const totalHPLoss = details.reduce((s, d) => s + d.loss, 0)

  // In new regime, HP loss set-off is not allowed
  const setOffThisYear = isNewRegime ? 0 : Math.min(totalHPLoss, 200000)
  const carriedForward = isNewRegime ? totalHPLoss : totalHPLoss - setOffThisYear

  return { totalHPIncome, totalHPLoss, setOffThisYear, carriedForward, details }
}
