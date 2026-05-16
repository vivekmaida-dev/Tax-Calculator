import {
  CG_RATE_CHANGE_DATE,
  GRANDFATHERING_DATE,
  EQUITY_STCG_BEFORE_JULY23,
  EQUITY_STCG_AFTER_JULY23,
  EQUITY_LTCG_BEFORE_JULY23_RATE,
  EQUITY_LTCG_BEFORE_JULY23_EXEMPTION,
  EQUITY_LTCG_AFTER_JULY23_RATE,
  EQUITY_LTCG_AFTER_JULY23_EXEMPTION,
  EQUITY_LTCG_HOLDING_MONTHS,
  PROPERTY_LTCG_RATE_WITH_INDEXATION,
  PROPERTY_LTCG_RATE_WITHOUT_INDEXATION,
  PROPERTY_LTCG_HOLDING_MONTHS,
  DEBT_MF_PIVOT_DATE,
  DEBT_MF_LTCG_HOLDING_MONTHS,
  VDA_TAX_RATE,
  CII,
} from './constants'
import type { CapitalGainEntry } from '../store/types'

function monthsBetween(start: Date, end: Date): number {
  return (
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth())
  )
}

function isLongTerm(purchaseDate: Date, saleDate: Date, holdingMonths: number): boolean {
  return monthsBetween(purchaseDate, saleDate) >= holdingMonths
}

export interface CapitalGainTaxResult {
  gain: number
  exemption: number
  taxableGain: number
  taxRate: number
  tax: number
  category: string
  note?: string
}

export function computeEquityCapitalGain(entry: CapitalGainEntry): CapitalGainTaxResult[] {
  const purchaseDate = new Date(entry.purchaseDate)
  const saleDate = new Date(entry.saleDate)
  const ltcg = isLongTerm(purchaseDate, saleDate, EQUITY_LTCG_HOLDING_MONTHS)

  // Grandfathering: if purchased before Jan 31 2018 and LTCG
  let effectiveCost = entry.purchaseCost
  if (ltcg && purchaseDate < GRANDFATHERING_DATE && entry.fmvJan31_2018) {
    effectiveCost = Math.max(entry.purchaseCost, Math.min(entry.fmvJan31_2018, entry.saleValue))
  }

  const rawGain = entry.saleValue - effectiveCost
  if (rawGain <= 0) {
    return [{ gain: rawGain, exemption: 0, taxableGain: rawGain, taxRate: 0, tax: 0, category: ltcg ? 'LTCL' : 'STCL' }]
  }

  const beforeCutoff = saleDate < CG_RATE_CHANGE_DATE

  if (!ltcg) {
    const rate = beforeCutoff ? EQUITY_STCG_BEFORE_JULY23 : EQUITY_STCG_AFTER_JULY23
    return [{
      gain: rawGain,
      exemption: 0,
      taxableGain: rawGain,
      taxRate: rate,
      tax: Math.round((rawGain * rate) / 100),
      category: 'STCG',
      note: beforeCutoff ? 'Before July 23, 2024 — 15% rate' : 'From July 23, 2024 — 20% rate',
    }]
  }

  // LTCG
  const exemption = beforeCutoff ? EQUITY_LTCG_BEFORE_JULY23_EXEMPTION : EQUITY_LTCG_AFTER_JULY23_EXEMPTION
  const rate = beforeCutoff ? EQUITY_LTCG_BEFORE_JULY23_RATE : EQUITY_LTCG_AFTER_JULY23_RATE
  const taxableGain = Math.max(0, rawGain - exemption)
  return [{
    gain: rawGain,
    exemption: taxableGain < rawGain ? Math.min(exemption, rawGain) : 0,
    taxableGain,
    taxRate: rate,
    tax: Math.round((taxableGain * rate) / 100),
    category: 'LTCG',
    note: beforeCutoff
      ? `Before July 23, 2024 — ₹1L exempt, 10%`
      : `From July 23, 2024 — ₹1.25L exempt, 12.5%`,
  }]
}

export function computeDebtMFGain(entry: CapitalGainEntry): CapitalGainTaxResult[] {
  const purchaseDate = new Date(entry.purchaseDate)
  const saleDate = new Date(entry.saleDate)
  const gain = entry.saleValue - entry.purchaseCost

  // Purchased on or after April 1 2023 — always slab rate
  if (purchaseDate >= DEBT_MF_PIVOT_DATE) {
    return [{
      gain,
      exemption: 0,
      taxableGain: gain,
      taxRate: 0,  // slab rate — added to regular income
      tax: 0,
      category: 'Debt MF (slab rate)',
      note: 'Purchased after April 1 2023 — taxed at slab rate, added to regular income',
    }]
  }

  // Purchased before April 1 2023 — old rules apply
  const ltcg = isLongTerm(purchaseDate, saleDate, DEBT_MF_LTCG_HOLDING_MONTHS)
  if (!ltcg) {
    return [{
      gain,
      exemption: 0,
      taxableGain: gain,
      taxRate: 0,  // slab rate
      tax: 0,
      category: 'Debt MF STCG (slab rate)',
      note: 'Held < 36 months — slab rate',
    }]
  }

  // LTCG with indexation (20%)
  const purchaseFY = getFY(purchaseDate)
  const saleFY = getFY(saleDate)
  const ciiPurchase = CII[purchaseFY] ?? 100
  const ciiSale = CII[saleFY] ?? CII['2025-26']
  const indexedCost = Math.round((entry.purchaseCost * ciiSale) / ciiPurchase)
  const indexedGain = Math.max(0, entry.saleValue - indexedCost)
  const tax = Math.round((indexedGain * 20) / 100)

  return [{
    gain,
    exemption: gain - indexedGain,
    taxableGain: indexedGain,
    taxRate: 20,
    tax,
    category: 'Debt MF LTCG (20% + indexation)',
    note: `Indexed cost: ₹${indexedCost.toLocaleString('en-IN')} (CII ${ciiPurchase}→${ciiSale})`,
  }]
}

export function computePropertyGain(
  entry: CapitalGainEntry,
  userPrefersIndexation: boolean
): CapitalGainTaxResult[] {
  const purchaseDate = new Date(entry.purchaseDate)
  const saleDate = new Date(entry.saleDate)
  const gain = entry.saleValue - entry.purchaseCost

  const ltcg = isLongTerm(purchaseDate, saleDate, PROPERTY_LTCG_HOLDING_MONTHS)

  if (!ltcg) {
    return [{
      gain,
      exemption: 0,
      taxableGain: gain,
      taxRate: 0,  // slab rate
      tax: 0,
      category: 'Property STCG (slab rate)',
    }]
  }

  const purchasedBeforeCutoff = purchaseDate < CG_RATE_CHANGE_DATE

  // Post July 23 2024 purchase — only 12.5% without indexation
  if (!purchasedBeforeCutoff) {
    const taxableGain = Math.max(0, gain - (entry.section54Reinvested ?? 0))
    return [{
      gain,
      exemption: entry.section54Reinvested ?? 0,
      taxableGain,
      taxRate: PROPERTY_LTCG_RATE_WITHOUT_INDEXATION,
      tax: Math.round((taxableGain * PROPERTY_LTCG_RATE_WITHOUT_INDEXATION) / 100),
      category: 'Property LTCG (12.5% no indexation)',
    }]
  }

  // Pre July 23 2024 purchase — give both options
  const purchaseFY = getFY(purchaseDate)
  const saleFY = getFY(saleDate)
  const ciiPurchase = CII[purchaseFY] ?? CII['2001-02']
  const ciiSale = CII[saleFY] ?? CII['2025-26']
  const indexedCost = Math.round((entry.purchaseCost * ciiSale) / ciiPurchase)
  const gainWithIndexation = Math.max(0, entry.saleValue - indexedCost - (entry.section54Reinvested ?? 0))
  const taxWithIndexation = Math.round((gainWithIndexation * PROPERTY_LTCG_RATE_WITH_INDEXATION) / 100)

  const gainWithoutIndexation = Math.max(0, gain - (entry.section54Reinvested ?? 0))
  const taxWithoutIndexation = Math.round((gainWithoutIndexation * PROPERTY_LTCG_RATE_WITHOUT_INDEXATION) / 100)

  const betterOption = taxWithIndexation <= taxWithoutIndexation ? 'indexation' : 'no_indexation'
  const useIndexation = userPrefersIndexation !== undefined ? userPrefersIndexation : betterOption === 'indexation'

  if (useIndexation) {
    return [{
      gain,
      exemption: gain - gainWithIndexation,
      taxableGain: gainWithIndexation,
      taxRate: PROPERTY_LTCG_RATE_WITH_INDEXATION,
      tax: taxWithIndexation,
      category: 'Property LTCG (20% + indexation)',
      note: `Option B (12.5% without indexation) would give ₹${taxWithoutIndexation.toLocaleString('en-IN')} tax — ${betterOption === 'indexation' ? 'indexation is better' : '12.5% would be better'}`,
    }]
  }

  return [{
    gain,
    exemption: gain - gainWithoutIndexation,
    taxableGain: gainWithoutIndexation,
    taxRate: PROPERTY_LTCG_RATE_WITHOUT_INDEXATION,
    tax: taxWithoutIndexation,
    category: 'Property LTCG (12.5% no indexation)',
    note: `Option A (20% + indexation) would give ₹${taxWithIndexation.toLocaleString('en-IN')} tax`,
  }]
}

export function computeVDAGain(entry: CapitalGainEntry): CapitalGainTaxResult {
  const gain = entry.saleValue - entry.purchaseCost
  if (gain <= 0) {
    return { gain, exemption: 0, taxableGain: 0, taxRate: VDA_TAX_RATE, tax: 0, category: 'VDA Loss (not deductible)' }
  }
  const tax = Math.round((gain * VDA_TAX_RATE) / 100)
  return {
    gain,
    exemption: 0,
    taxableGain: gain,
    taxRate: VDA_TAX_RATE,
    tax,
    category: 'VDA/Crypto (30% flat)',
    note: 'Losses from other VDAs cannot offset this gain',
  }
}

export function getFY(date: Date): string {
  const year = date.getFullYear()
  const month = date.getMonth() // 0-indexed, April = 3
  if (month >= 3) {
    return `${year}-${String(year + 1).slice(-2)}`
  }
  return `${year - 1}-${String(year).slice(-2)}`
}

export interface AllCapitalGainsTax {
  equityStcgBefore: number
  equityStcgAfter: number
  equityLtcgBefore: number
  equityLtcgAfter: number
  propertyTax: number
  debtMfSlabIncome: number   // to be added to regular income
  goldTax: number
  unlistedTax: number
  vdaTax: number
  totalCGTax: number          // excludes debt MF slab income
  totalSlabAdditions: number  // items to add to taxable income
  details: CapitalGainTaxResult[]
}

export function computeAllCapitalGains(
  entries: CapitalGainEntry[],
  userPrefersPropertyIndexation = true
): AllCapitalGainsTax {
  let equityStcgBefore = 0
  let equityStcgAfter = 0
  let equityLtcgBefore = 0
  let equityLtcgAfter = 0
  let propertyTax = 0
  let debtMfSlabIncome = 0
  let goldTax = 0
  let unlistedTax = 0
  let vdaTax = 0
  const details: CapitalGainTaxResult[] = []

  for (const entry of entries) {
    if (entry.assetClass === 'equity' || entry.assetClass === 'equity_mf') {
      const results = computeEquityCapitalGain(entry)
      for (const r of results) {
        if (r.category === 'STCG') {
          const saleDate = new Date(entry.saleDate)
          if (saleDate < CG_RATE_CHANGE_DATE) equityStcgBefore += r.tax
          else equityStcgAfter += r.tax
        } else if (r.category === 'LTCG') {
          const saleDate = new Date(entry.saleDate)
          if (saleDate < CG_RATE_CHANGE_DATE) equityLtcgBefore += r.tax
          else equityLtcgAfter += r.tax
        }
        details.push(r)
      }
    } else if (entry.assetClass === 'debt_mf') {
      const results = computeDebtMFGain(entry)
      for (const r of results) {
        if (r.taxRate === 0) debtMfSlabIncome += r.gain  // add to regular income
        details.push(r)
      }
    } else if (entry.assetClass === 'property') {
      const results = computePropertyGain(entry, userPrefersPropertyIndexation)
      for (const r of results) {
        propertyTax += r.tax
        details.push(r)
      }
    } else if (entry.assetClass === 'gold' || entry.assetClass === 'gold_etf') {
      const gain = entry.saleValue - entry.purchaseCost
      if (gain > 0) {
        const tax = Math.round((gain * PROPERTY_LTCG_RATE_WITHOUT_INDEXATION) / 100)
        goldTax += tax
        details.push({ gain, exemption: 0, taxableGain: gain, taxRate: PROPERTY_LTCG_RATE_WITHOUT_INDEXATION, tax, category: 'Gold LTCG (12.5%)' })
      }
    } else if (entry.assetClass === 'unlisted_shares') {
      const gain = entry.saleValue - entry.purchaseCost
      const purchaseDate = new Date(entry.purchaseDate)
      const saleDate = new Date(entry.saleDate)
      const ltcg = isLongTerm(purchaseDate, saleDate, PROPERTY_LTCG_HOLDING_MONTHS)
      if (ltcg && gain > 0) {
        const tax = Math.round((gain * PROPERTY_LTCG_RATE_WITHOUT_INDEXATION) / 100)
        unlistedTax += tax
        details.push({ gain, exemption: 0, taxableGain: gain, taxRate: PROPERTY_LTCG_RATE_WITHOUT_INDEXATION, tax, category: 'Unlisted Shares LTCG (12.5%)' })
      } else if (!ltcg) {
        debtMfSlabIncome += gain  // slab rate for STCG on unlisted
        details.push({ gain, exemption: 0, taxableGain: gain, taxRate: 0, tax: 0, category: 'Unlisted Shares STCG (slab rate)' })
      }
    } else if (entry.assetClass === 'vda') {
      const result = computeVDAGain(entry)
      vdaTax += result.tax
      details.push(result)
    }
  }

  const totalCGTax = equityStcgBefore + equityStcgAfter + equityLtcgBefore + equityLtcgAfter + propertyTax + goldTax + unlistedTax + vdaTax

  return {
    equityStcgBefore,
    equityStcgAfter,
    equityLtcgBefore,
    equityLtcgAfter,
    propertyTax,
    debtMfSlabIncome,
    goldTax,
    unlistedTax,
    vdaTax,
    totalCGTax,
    totalSlabAdditions: debtMfSlabIncome,
    details,
  }
}
