export type TaxRegime = 'new' | 'old'
export type ResidencyStatus = 'resident' | 'nri' | 'rnor' | 'deemed_resident'
export type EmployerType = 'private' | 'government'
export type AssetClass =
  | 'equity'
  | 'equity_mf'
  | 'debt_mf'
  | 'property'
  | 'gold'
  | 'gold_etf'
  | 'unlisted_shares'
  | 'vda'

export interface CapitalGainEntry {
  id: string
  assetClass: AssetClass
  description: string
  purchaseDate: string   // ISO date string
  saleDate: string       // ISO date string
  purchaseCost: number
  saleValue: number
  fmvJan31_2018?: number   // for grandfathering
  ciiPurchaseYear?: string // e.g. "2015-16"
  isInherited?: boolean
  inheritedOwnerCost?: number
  inheritedOwnerPurchaseDate?: string
  section54Reinvested?: number
  section54ECInvested?: number
}

export interface PropertyIncome {
  id: string
  type: 'self_occupied' | 'let_out' | 'deemed_let_out'
  annualRentReceived?: number
  municipalValue?: number
  fairRent?: number
  municipalTaxesPaid: number
  homeLoanInterest: number
  preConstructionInterestTotal?: number
  preConstructionYearsElapsed?: number
  unrealizedRent?: number
  isSecondSelfOccupied?: boolean
}

export interface BusinessIncome {
  type: 'regular' | 'presumptive_44ad' | 'presumptive_44ada' | 'fo' | 'intraday'
  turnover?: number
  digitalReceiptsPercent?: number
  netProfitDeclared?: number
  actualProfit?: number
  expenses?: number
}

export interface SalaryDetails {
  basic: number
  da: number
  hraReceived: number
  lta: number
  bonus: number
  otherAllowances: number
  childEducationAllowance: number
  hostelAllowance: number
  mealVoucherMonthly: number
  professionalTax: number
  perquisiteValue: number
  esopPerquisite: number
  employerEpfContribution: number
  employerNpsContribution: number
  rentPaid: number
  city: string
  isMetroCity: boolean
}

export interface Deductions {
  sec80C: number
  sec80CCC: number
  sec80CCD1: number
  sec80CCD1B: number
  sec80CCD2: number
  sec80D_self: number
  sec80D_parents: number
  parentsAge60Plus: boolean
  sec80DD: number
  sec80DDSevere: boolean
  sec80DDB: number
  sec80DDBSenior: boolean
  sec80E: number
  sec80EE: number
  sec80EEA: number
  sec80EEB: number
  sec80G: number
  sec80GG: number
  sec80RRB: number
  sec80TTA: number
  sec80TTB: number
  sec80U: number
  sec80USevere: boolean
}

export interface TDSEntry {
  payerName: string
  amount: number
  category: 'salary' | 'bank_interest' | 'property_sale' | 'dividend' | 'other'
}

export interface AdvanceTaxPaid {
  date: string
  amount: number
}

export interface CarryForwardLoss {
  year: string
  type: 'non_speculative' | 'speculative' | 'hp' | 'stcl' | 'ltcl'
  amount: number
}

export interface TaxInputs {
  // Personal
  name: string
  pan: string
  residencyStatus: ResidencyStatus
  age: number
  employerType: EmployerType

  // Salary
  salary: SalaryDetails

  // Multiple employers (job change)
  additionalSalaries: Array<{
    employerName: string
    grossSalary: number
    tdsDeducted: number
  }>

  // Capital gains
  capitalGains: CapitalGainEntry[]

  // House property
  properties: PropertyIncome[]

  // Business
  businessIncomes: BusinessIncome[]

  // Other income
  bankInterest: number
  dividendIncome: number
  familyPension: number
  lotteryWinnings: number
  onlineGamingWinnings: number
  giftsFromNonRelatives: number
  agriculturalIncome: number
  taxRefundInterest: number
  otherIncome: number
  foreignIncome: number

  // Deductions
  deductions: Deductions

  // TDS
  tdsEntries: TDSEntry[]
  advanceTaxPaid: AdvanceTaxPaid[]

  // Carry forward losses
  carryForwardLosses: CarryForwardLoss[]

  // Special
  section89ArrearRelief: number
  arrearYear?: string
  arrearAmount?: number
  hasESOPs: boolean
  hasVDA: boolean

  // Regime preference (auto-compute both, user can override)
  preferredRegime?: TaxRegime
}

export interface SlabBreakdown {
  from: number
  to: number
  rate: number
  incomeInSlab: number
  taxOnSlab: number
}

export interface CapitalGainsTax {
  equity_stcg_before: number
  equity_stcg_after: number
  equity_ltcg_before: number
  equity_ltcg_after: number
  debt_mf_slab: number
  debt_mf_old: number
  property: number
  gold: number
  unlisted: number
  vda: number
  total: number
}

export interface RegimeTaxResult {
  regime: TaxRegime
  grossTotalIncome: number
  totalDeductions: number
  taxableIncome: number
  slabTax: number
  slabBreakdown: SlabBreakdown[]
  capitalGainsTax: number
  totalBeforeRebate: number
  rebate87A: number
  taxAfterRebate: number
  surcharge: number
  marginalRelief: number
  cess: number
  totalTax: number
  effectiveRate: number
  deductionsLostInNewRegime?: string[]
}

export interface TaxResult {
  newRegime: RegimeTaxResult
  oldRegime: RegimeTaxResult
  recommendedRegime: TaxRegime
  recommendationReason: string
  tdsTotal: number
  advanceTaxTotal: number
  totalTaxPaid: number
  balanceTax: number
  refundDue: number
  advanceTaxRequired: boolean
  advanceTaxSchedule: Array<{ byDate: string; amount: number; interest234C: number }>
  interest234A: number
  interest234B: number
  warnings: string[]
  whatIfOpportunities: WhatIfOpportunity[]
}

export interface WhatIfOpportunity {
  section: string
  label: string
  description: string
  currentAmount: number
  maxAmount: number
  taxSaving: number
}

export interface ParsedFormData {
  source: 'form16' | 'form26as' | 'ais' | 'broker' | 'manual'
  confidence: number
  fields: Partial<TaxInputs>
  warnings: string[]
}
