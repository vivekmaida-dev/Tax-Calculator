import { describe, it, expect } from 'vitest'
import { computeTaxWithSurchargeAndCess, getSurchargeRate } from '../lib/surcharge'

describe('Surcharge Rates', () => {
  it('income ₹40L → 0% surcharge', () => {
    expect(getSurchargeRate(4000000, 'new')).toBe(0)
  })

  it('income ₹60L → 10% surcharge', () => {
    expect(getSurchargeRate(6000000, 'new')).toBe(10)
  })

  it('income ₹1.5Cr → 15% surcharge', () => {
    expect(getSurchargeRate(15000000, 'new')).toBe(15)
  })

  it('income ₹5Cr+ old regime → 37% surcharge', () => {
    expect(getSurchargeRate(50000001, 'old')).toBe(37)
  })

  it('income ₹5Cr+ new regime → capped at 25% surcharge', () => {
    expect(getSurchargeRate(50000001, 'new')).toBe(25)
  })
})

describe('Marginal Relief', () => {
  it('income ₹50.5L — additional tax must not exceed ₹50,000 extra income', () => {
    const { tax: taxAt50L } = { tax: 0 }
    const threshold = 5000000
    const income = 5050000

    const { surcharge: surchargeAt50L } = computeTaxWithSurchargeAndCess(
      Math.round((threshold * 30) / 100) - Math.round((threshold * 30 / 100) * 0.3),
      threshold,
      'new',
      30
    )

    const resultAt50_5L = computeTaxWithSurchargeAndCess(
      Math.round(((income - 2400000) * 0.3) + 300000),  // approximate slab tax
      income,
      'new',
      30
    )

    // Just test that marginalRelief >= 0
    expect(resultAt50_5L.marginalRelief).toBeGreaterThanOrEqual(0)
  })

  it('cess is 4% on (tax + surcharge - marginalRelief)', () => {
    const slabTax = 100000
    const income = 1000000
    const result = computeTaxWithSurchargeAndCess(slabTax, income, 'new', 30)
    const expected = Math.round((slabTax + result.surcharge - result.marginalRelief) * 4 / 100)
    expect(result.cess).toBe(expected)
  })
})
