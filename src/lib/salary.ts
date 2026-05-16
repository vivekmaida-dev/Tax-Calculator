import { METRO_CITIES } from './constants'
import type { SalaryDetails } from '../store/types'

export interface HRAExemption {
  hraReceived: number
  metroPercent: number
  basicDaPct: number
  rentMinusTenPct: number
  exemptAmount: number
  isMetro: boolean
}

export function computeHRAExemption(salary: SalaryDetails): HRAExemption {
  const { basic, da, hraReceived, rentPaid, city } = salary
  const isMetro = METRO_CITIES.some((m) => city.toLowerCase().includes(m.toLowerCase()))

  if (rentPaid <= 0 || hraReceived <= 0) {
    return {
      hraReceived,
      metroPercent: isMetro ? 50 : 40,
      basicDaPct: 0,
      rentMinusTenPct: 0,
      exemptAmount: 0,
      isMetro,
    }
  }

  const metroPercent = isMetro ? 50 : 40
  const basicDA = basic + da

  const a = hraReceived
  const b = Math.round((basicDA * metroPercent) / 100)
  const c = Math.max(0, rentPaid - Math.round((basicDA * 10) / 100))

  const exemptAmount = Math.min(a, b, c)

  return {
    hraReceived,
    metroPercent,
    basicDaPct: b,
    rentMinusTenPct: c,
    exemptAmount,
    isMetro,
  }
}

export function computeSec80GG(
  rentPaid: number,
  adjustedGrossIncome: number
): number {
  if (rentPaid <= 0) return 0
  const a = 5000 * 12  // ₹5,000/month
  const b = Math.round((adjustedGrossIncome * 25) / 100)
  const c = Math.max(0, rentPaid - Math.round((adjustedGrossIncome * 10) / 100))
  return Math.min(a, b, c)
}

export function computeGratuityExemption(
  gratuityReceived: number,
  lastDrawnBasicDA: number,
  yearsOfService: number,
  isGovernmentEmployee: boolean
): number {
  if (isGovernmentEmployee) return gratuityReceived

  const a = gratuityReceived
  const b = Math.round((lastDrawnBasicDA / 26) * 15 * yearsOfService)
  const c = 2000000
  return Math.min(a, b, c)
}

export function computeLeaveEncashmentExemption(
  amount: number,
  avgMonthlyBasicDA: number,
  earnedLeaveBalance: number,
  yearsOfService: number,
  isGovernmentEmployee: boolean
): number {
  if (isGovernmentEmployee) return amount

  const a = amount
  const b = avgMonthlyBasicDA * 10
  const c = Math.round((avgMonthlyBasicDA / 30) * earnedLeaveBalance)
  const d = 2500000
  return Math.min(a, b, c, d)
}

export function computeCommutedPensionExemption(
  commutedValue: number,
  hasGratuity: boolean,
  isGovernmentEmployee: boolean
): number {
  if (isGovernmentEmployee) return commutedValue
  return hasGratuity ? Math.round(commutedValue / 3) : Math.round(commutedValue / 2)
}

export function computeGrossSalary(salary: SalaryDetails): number {
  return (
    salary.basic +
    salary.da +
    salary.hraReceived +
    salary.lta +
    salary.bonus +
    salary.otherAllowances +
    salary.childEducationAllowance +
    salary.hostelAllowance +
    salary.mealVoucherMonthly * 12 +
    salary.perquisiteValue +
    salary.esopPerquisite
  )
}

export function computeChildAllowanceExempt(childCount: number): number {
  const children = Math.min(childCount, 2)
  return children * 100 * 12  // ₹100/month per child, max 2
}

export function computeHostelAllowanceExempt(childCount: number): number {
  const children = Math.min(childCount, 2)
  return children * 300 * 12  // ₹300/month per child, max 2
}

export function computeMealVoucherExempt(monthlyAmount: number): number {
  const exemptPerMonth = 50 * 2 * 22  // ₹50/meal, 2 meals, 22 days
  return Math.min(monthlyAmount, exemptPerMonth) * 12
}
