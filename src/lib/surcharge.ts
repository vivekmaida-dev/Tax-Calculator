import {
  SURCHARGE_BRACKETS,
  SURCHARGE_NEW_REGIME_MAX_RATE,
  CESS_RATE,
  SURCHARGE_THRESHOLDS,
} from './constants'
import type { TaxRegime } from '../store/types'
import { computeSlabTax } from './slabs'

export function getSurchargeRate(totalIncome: number, regime: TaxRegime): number {
  let rate = 0
  for (const bracket of SURCHARGE_BRACKETS) {
    if (totalIncome > bracket.above) {
      rate = bracket.rate
    }
  }
  if (regime === 'new' && rate > SURCHARGE_NEW_REGIME_MAX_RATE) {
    rate = SURCHARGE_NEW_REGIME_MAX_RATE
  }
  return rate
}

export function computeMarginalRelief(
  totalIncome: number,
  slabTax: number,
  regime: TaxRegime,
  age: number
): number {
  let relief = 0

  for (const threshold of SURCHARGE_THRESHOLDS) {
    if (totalIncome <= threshold) break

    // Tax at threshold with surcharge
    const { tax: taxAtThreshold } = computeSlabTax(threshold, regime, age)
    const surchargeRateAtThreshold = getSurchargeRate(threshold, regime)
    const taxWithSurchargeAtThreshold =
      taxAtThreshold + Math.round((taxAtThreshold * surchargeRateAtThreshold) / 100)

    // Current tax with surcharge
    const surchargeRate = getSurchargeRate(totalIncome, regime)
    const currentTaxWithSurcharge = slabTax + Math.round((slabTax * surchargeRate) / 100)

    const incomeAboveThreshold = totalIncome - threshold
    const additionalTax = currentTaxWithSurcharge - taxWithSurchargeAtThreshold

    if (additionalTax > incomeAboveThreshold) {
      const candidateRelief = additionalTax - incomeAboveThreshold
      if (candidateRelief > relief) relief = candidateRelief
    }
  }

  return Math.max(0, relief)
}

export function computeTaxWithSurchargeAndCess(
  slabTax: number,
  totalIncome: number,
  regime: TaxRegime,
  age: number
): { surcharge: number; marginalRelief: number; cess: number; totalTax: number } {
  const surchargeRate = getSurchargeRate(totalIncome, regime)
  const rawSurcharge = Math.round((slabTax * surchargeRate) / 100)

  const marginalRelief = computeMarginalRelief(totalIncome, slabTax, regime, age)

  const taxAfterRelief = slabTax + rawSurcharge - marginalRelief
  const cess = Math.round((taxAfterRelief * CESS_RATE) / 100)
  const totalTax = taxAfterRelief + cess

  return {
    surcharge: rawSurcharge,
    marginalRelief,
    cess,
    totalTax,
  }
}
