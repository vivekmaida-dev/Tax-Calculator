import {
  ADVANCE_TAX_THRESHOLD,
  ADVANCE_TAX_INSTALLMENTS,
  INTEREST_234B_RATE,
  INTEREST_234C_RATE,
} from './constants'

export interface AdvanceTaxInstallment {
  byDate: string
  cumPercent: number
  dueAmount: number
  paidAmount: number
  shortfall: number
  interest234C: number
}

export function computeAdvanceTax(params: {
  totalTax: number
  tdsTotal: number
  advanceTaxPaid: Array<{ date: string; amount: number }>
  isSeniorCitizen: boolean
  hasBusinessIncome: boolean
}): {
  required: boolean
  netTaxLiability: number
  schedule: AdvanceTaxInstallment[]
  total234C: number
  total234B: number
} {
  const { totalTax, tdsTotal, advanceTaxPaid, isSeniorCitizen, hasBusinessIncome } = params

  const netLiability = Math.max(0, totalTax - tdsTotal)

  // Senior citizens with no business income are exempt
  if (isSeniorCitizen && !hasBusinessIncome) {
    return {
      required: false,
      netTaxLiability: netLiability,
      schedule: [],
      total234C: 0,
      total234B: 0,
    }
  }

  if (netLiability <= ADVANCE_TAX_THRESHOLD) {
    return {
      required: false,
      netTaxLiability: netLiability,
      schedule: [],
      total234C: 0,
      total234B: 0,
    }
  }

  const totalPaid = advanceTaxPaid.reduce((s, p) => s + p.amount, 0)
  let total234C = 0

  const schedule: AdvanceTaxInstallment[] = ADVANCE_TAX_INSTALLMENTS.map((inst) => {
    const dueAmount = Math.round((netLiability * inst.cumPercent) / 100)
    const paidAmount = Math.min(totalPaid, dueAmount)
    const shortfall = Math.max(0, dueAmount - paidAmount)
    const interest234C = shortfall > 0 ? Math.round(shortfall * INTEREST_234C_RATE * 3 / 100) : 0
    total234C += interest234C
    return { byDate: inst.byDate, cumPercent: inst.cumPercent, dueAmount, paidAmount, shortfall, interest234C }
  })

  // 234B: if advance tax paid < 90% of assessed tax
  const total234B =
    totalPaid < Math.round((totalTax * 90) / 100)
      ? Math.round((Math.max(0, totalTax - totalPaid - tdsTotal) * INTEREST_234B_RATE * 12) / 100)
      : 0

  return {
    required: true,
    netTaxLiability: netLiability,
    schedule,
    total234C,
    total234B,
  }
}
