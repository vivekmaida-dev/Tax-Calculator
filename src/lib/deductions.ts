import {
  SEC_80C_LIMIT,
  SEC_80CCD_1B_LIMIT,
  SEC_80CCD_2_RATE_PRIVATE,
  SEC_80CCD_2_RATE_GOVT,
  SEC_80D_SELF_LIMIT,
  SEC_80D_PARENTS_LIMIT,
  SEC_80D_PARENTS_SENIOR_LIMIT,
  SEC_80D_PREVENTIVE_CHECKUP,
  SEC_80DD_NORMAL,
  SEC_80DD_SEVERE,
  SEC_80DDB_NORMAL,
  SEC_80DDB_SENIOR,
  SEC_80EE_LIMIT,
  SEC_80EEA_LIMIT,
  SEC_80EEB_LIMIT,
  SEC_80RRB_LIMIT,
  SEC_80TTA_LIMIT,
  SEC_80TTB_LIMIT,
  SEC_80U_NORMAL,
  SEC_80U_SEVERE,
} from './constants'
import type { Deductions, TaxRegime, EmployerType } from '../store/types'

export interface DeductionResult {
  section: string
  label: string
  claimed: number
  limit: number
  allowed: number
  availableInNewRegime: boolean
}

export function computeDeductions(
  d: Deductions,
  regime: TaxRegime,
  age: number,
  employerType: EmployerType,
  basicDA: number,
  adjustedGrossIncome: number
): { total: number; details: DeductionResult[]; results: Record<string, number> } {
  const results: Record<string, number> = {}
  const details: DeductionResult[] = []

  function add(section: string, label: string, claimed: number, limit: number, availableInNew: boolean) {
    const allowed = regime === 'new' && !availableInNew ? 0 : Math.min(claimed, limit)
    results[section] = allowed
    details.push({ section, label, claimed, limit, allowed, availableInNewRegime: availableInNew })
    return allowed
  }

  // 80C bucket: 80C + 80CCC + 80CCD(1) combined limit ₹1.5L
  const combined80C = (d.sec80C ?? 0) + (d.sec80CCC ?? 0) + (d.sec80CCD1 ?? 0)
  const allowed80C = add('80C', 'Investments (PF, PPF, ELSS, LIC, home loan principal)', combined80C, SEC_80C_LIMIT, false)

  // 80CCD(1B) — over and above 80C
  const allowed80CCD1B = add('80CCD(1B)', 'Extra NPS contribution (over 80C limit)', d.sec80CCD1B ?? 0, SEC_80CCD_1B_LIMIT, false)

  // 80CCD(2) — employer NPS, available in new regime
  const ccd2Rate = employerType === 'government' ? SEC_80CCD_2_RATE_GOVT : SEC_80CCD_2_RATE_PRIVATE
  const ccd2Limit = Math.round((basicDA * ccd2Rate) / 100)
  const allowed80CCD2 = add('80CCD(2)', "Employer's NPS contribution", d.sec80CCD2 ?? 0, ccd2Limit, true)

  // 80D
  const selfLimit = SEC_80D_SELF_LIMIT
  const parentLimit = d.parentsAge60Plus ? SEC_80D_PARENTS_SENIOR_LIMIT : SEC_80D_PARENTS_LIMIT
  const allowed80D_self = add('80D (self)', 'Health insurance — you & family', d.sec80D_self ?? 0, selfLimit, false)
  const allowed80D_parents = add('80D (parents)', 'Health insurance — parents', d.sec80D_parents ?? 0, parentLimit, false)

  // 80DD
  add('80DD', 'Insurance/maintenance for dependent with disability', d.sec80DD ?? 0, d.sec80DDSevere ? SEC_80DD_SEVERE : SEC_80DD_NORMAL, false)

  // 80DDB
  const ddbLimit = d.sec80DDBSenior ? SEC_80DDB_SENIOR : SEC_80DDB_NORMAL
  add('80DDB', 'Treatment of specified critical illness', d.sec80DDB ?? 0, ddbLimit, false)

  // 80E
  add('80E', 'Education loan interest (no cap, 8 years)', d.sec80E ?? 0, Infinity, false)

  // 80EE
  add('80EE', 'First home loan extra interest (loan sanctioned 2016-17)', d.sec80EE ?? 0, SEC_80EE_LIMIT, false)

  // 80EEA
  add('80EEA', 'Affordable home loan extra interest (Apr 2019 – Mar 2022)', d.sec80EEA ?? 0, SEC_80EEA_LIMIT, false)

  // 80EEB
  add('80EEB', 'Electric vehicle loan interest', d.sec80EEB ?? 0, SEC_80EEB_LIMIT, false)

  // 80G
  add('80G', 'Donations to approved charities', d.sec80G ?? 0, Math.round((adjustedGrossIncome * 10) / 100), false)

  // 80GG — only if no HRA
  const allowed80GG = add('80GG', 'Rent paid (no HRA received)', d.sec80GG ?? 0, 60000, false)

  // 80RRB
  add('80RRB', 'Patent royalty income', d.sec80RRB ?? 0, SEC_80RRB_LIMIT, false)

  // 80TTA / 80TTB — mutually exclusive
  if (age >= 60) {
    add('80TTB', 'Bank interest income (savings + FD) — seniors', d.sec80TTB ?? 0, SEC_80TTB_LIMIT, false)
  } else {
    add('80TTA', 'Savings bank interest', d.sec80TTA ?? 0, SEC_80TTA_LIMIT, false)
  }

  // 80U
  add('80U', 'Self disability', d.sec80U ?? 0, d.sec80USevere ? SEC_80U_SEVERE : SEC_80U_NORMAL, false)

  const total = details.reduce((s, d) => s + d.allowed, 0)
  return { total, details, results }
}

export function getDeductionsLostInNewRegime(details: DeductionResult[]): string[] {
  return details
    .filter((d) => !d.availableInNewRegime && d.allowed > 0)
    .map((d) => `${d.section}: ₹${d.allowed.toLocaleString('en-IN')}`)
}
