import { describe, it, expect } from 'vitest'
import {
  computeEquityCapitalGain,
  computeDebtMFGain,
  computePropertyGain,
  computeVDAGain,
} from '../lib/capitalGains'
import type { CapitalGainEntry } from '../store/types'

function entry(overrides: Partial<CapitalGainEntry>): CapitalGainEntry {
  return {
    id: 'test',
    assetClass: 'equity',
    description: 'Test',
    purchaseDate: '2023-01-01',
    saleDate: '2025-01-01',
    purchaseCost: 100000,
    saleValue: 200000,
    ...overrides,
  }
}

describe('Equity STCG', () => {
  it('sold June 15 2024 (before cutoff) → 15% rate', () => {
    const e = entry({ purchaseDate: '2024-05-01', saleDate: '2024-06-15', purchaseCost: 100000, saleValue: 120000 })
    const results = computeEquityCapitalGain(e)
    expect(results[0].taxRate).toBe(15)
  })

  it('sold July 23 2024 (on cutoff) → 20% rate', () => {
    const e = entry({ purchaseDate: '2024-06-01', saleDate: '2024-07-23', purchaseCost: 100000, saleValue: 120000 })
    const results = computeEquityCapitalGain(e)
    expect(results[0].taxRate).toBe(20)
  })

  it('sold August 5 2024 (after cutoff) → 20% rate', () => {
    const e = entry({ purchaseDate: '2024-07-01', saleDate: '2024-08-05', purchaseCost: 100000, saleValue: 120000 })
    const results = computeEquityCapitalGain(e)
    expect(results[0].taxRate).toBe(20)
  })
})

describe('Equity LTCG', () => {
  it('LTCG ₹1,00,000 sold before July 23 2024 → entirely exempt', () => {
    const e = entry({ purchaseDate: '2022-01-01', saleDate: '2024-01-01', purchaseCost: 0, saleValue: 100000 })
    const results = computeEquityCapitalGain(e)
    expect(results[0].taxableGain).toBe(0)
    expect(results[0].tax).toBe(0)
  })

  it('LTCG ₹1,00,001 sold before July 23 2024 → ₹1 taxed at 10%', () => {
    const e = entry({ purchaseDate: '2022-01-01', saleDate: '2024-01-01', purchaseCost: 0, saleValue: 100001 })
    const results = computeEquityCapitalGain(e)
    expect(results[0].taxableGain).toBe(1)
    expect(results[0].tax).toBe(0)  // rounds to 0 for ₹1
  })

  it('LTCG ₹1,25,000 sold after July 23 2024 → entirely exempt', () => {
    const e = entry({ purchaseDate: '2023-01-01', saleDate: '2024-08-01', purchaseCost: 0, saleValue: 125000 })
    const results = computeEquityCapitalGain(e)
    expect(results[0].taxableGain).toBe(0)
    expect(results[0].tax).toBe(0)
  })

  it('LTCG ₹1,25,001 sold after July 23 2024 → ₹1 taxed at 12.5%', () => {
    const e = entry({ purchaseDate: '2023-01-01', saleDate: '2024-08-01', purchaseCost: 0, saleValue: 125001 })
    const results = computeEquityCapitalGain(e)
    expect(results[0].taxableGain).toBe(1)
  })

  it('Grandfathering: bought 2015 @₹100, FMV Jan31 2018=₹200, sold 2025 @₹300 → cost=₹200, gain=₹100', () => {
    const e = entry({
      purchaseDate: '2015-01-01',
      saleDate: '2025-01-01',
      purchaseCost: 100,
      saleValue: 300,
      fmvJan31_2018: 200,
    })
    const results = computeEquityCapitalGain(e)
    expect(results[0].gain).toBe(100)  // 300 - 200 = 100 (not 200)
  })
})

describe('Debt MF', () => {
  it('purchased before April 1 2023, held 36+ months → LTCG with indexation at 20%', () => {
    const e = entry({
      assetClass: 'debt_mf',
      purchaseDate: '2019-01-01',
      saleDate: '2022-06-01',
      purchaseCost: 100000,
      saleValue: 130000,
    })
    const results = computeDebtMFGain(e)
    expect(results[0].taxRate).toBe(20)
  })

  it('purchased on May 1 2023 → slab rate (taxRate = 0 means add to income)', () => {
    const e = entry({
      assetClass: 'debt_mf',
      purchaseDate: '2023-05-01',
      saleDate: '2025-01-01',
      purchaseCost: 100000,
      saleValue: 120000,
    })
    const results = computeDebtMFGain(e)
    expect(results[0].taxRate).toBe(0)
    expect(results[0].category).toContain('slab rate')
  })
})

describe('VDA / Crypto', () => {
  it('VDA gain ₹50K → tax ₹15,000 (30%)', () => {
    const e = entry({ assetClass: 'vda', purchaseCost: 0, saleValue: 50000 })
    const result = computeVDAGain(e)
    expect(result.tax).toBe(15000)
    expect(result.taxRate).toBe(30)
  })

  it('VDA loss → tax = 0 (loss not deductible)', () => {
    const e = entry({ assetClass: 'vda', purchaseCost: 100000, saleValue: 70000 })
    const result = computeVDAGain(e)
    expect(result.tax).toBe(0)
  })
})

describe('Property LTCG', () => {
  it('property sold after July 23 2024 → 12.5% without indexation', () => {
    const e = entry({
      assetClass: 'property',
      purchaseDate: '2024-08-01',
      saleDate: '2027-01-01',
      purchaseCost: 5000000,
      saleValue: 8000000,
    })
    const results = computePropertyGain(e, false)
    expect(results[0].taxRate).toBe(12.5)
  })
})
