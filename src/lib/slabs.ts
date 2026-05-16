import {
  NEW_REGIME_SLABS,
  OLD_REGIME_SLABS,
  SENIOR_CITIZEN_BASIC_EXEMPTION,
  SUPER_SENIOR_CITIZEN_BASIC_EXEMPTION,
} from './constants'
import type { TaxRegime, SlabBreakdown } from '../store/types'

export function getSlabs(regime: TaxRegime, age: number) {
  if (regime === 'new') return NEW_REGIME_SLABS

  // Old regime adjustments for senior citizens
  if (age >= 80) {
    return OLD_REGIME_SLABS.map((s) =>
      s.from < SUPER_SENIOR_CITIZEN_BASIC_EXEMPTION
        ? { ...s, from: Math.max(s.from, 0), to: Math.max(s.to, 0) }
        : s
    ).map((s, i) => {
      if (i === 0) return { from: 0, to: SUPER_SENIOR_CITIZEN_BASIC_EXEMPTION, rate: 0 }
      if (i === 1) return { from: SUPER_SENIOR_CITIZEN_BASIC_EXEMPTION, to: 1000000, rate: 20 }
      return { from: 1000000, to: Infinity, rate: 30 }
    })
  }

  if (age >= 60) {
    return [
      { from: 0, to: SENIOR_CITIZEN_BASIC_EXEMPTION, rate: 0 },
      { from: SENIOR_CITIZEN_BASIC_EXEMPTION, to: 500000, rate: 5 },
      { from: 500000, to: 1000000, rate: 20 },
      { from: 1000000, to: Infinity, rate: 30 },
    ]
  }

  return OLD_REGIME_SLABS
}

export function computeSlabTax(
  taxableIncome: number,
  regime: TaxRegime,
  age: number
): { tax: number; breakdown: SlabBreakdown[] } {
  const slabs = getSlabs(regime, age)
  let tax = 0
  const breakdown: SlabBreakdown[] = []

  for (const slab of slabs) {
    if (taxableIncome <= slab.from) break
    const incomeInSlab = Math.min(taxableIncome, slab.to === Infinity ? taxableIncome : slab.to) - slab.from
    if (incomeInSlab <= 0) continue
    const taxOnSlab = Math.round((incomeInSlab * slab.rate) / 100)
    tax += taxOnSlab
    breakdown.push({
      from: slab.from,
      to: slab.to,
      rate: slab.rate,
      incomeInSlab,
      taxOnSlab,
    })
  }

  return { tax, breakdown }
}
