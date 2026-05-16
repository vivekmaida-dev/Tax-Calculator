import { describe, it, expect } from 'vitest'
import { computeSlabTax } from '../lib/slabs'

describe('Slab Tax — New Regime', () => {
  it('zero income → zero tax', () => {
    expect(computeSlabTax(0, 'new', 30).tax).toBe(0)
  })

  it('income exactly ₹12,00,000 → slab tax ₹60,000 (before rebate)', () => {
    // 0-4L: 0%, 4-8L: 5% = 20000, 8-12L: 10% = 40000 → total 60000
    expect(computeSlabTax(1200000, 'new', 30).tax).toBe(60000)
  })

  it('income ₹12,00,001 → slab tax ≥ 60,000 (in 15% slab now)', () => {
    // ₹1 in 15% slab → rounds to 0, so slab tax stays 60000
    // The KEY difference is 87A rebate does NOT apply (income > 12L)
    const { tax } = computeSlabTax(1200001, 'new', 30)
    expect(tax).toBeGreaterThanOrEqual(60000)
  })

  it('income ₹5,00,000 new regime → correct slab tax', () => {
    // 0-4L: 0%, 4-5L: 5% = 5000
    expect(computeSlabTax(500000, 'new', 30).tax).toBe(5000)
  })

  it('income ₹20,00,000 new regime → correct slab tax', () => {
    // 0-4L: 0%, 4-8L: 20000, 8-12L: 40000, 12-16L: 60000, 16-20L: 80000
    expect(computeSlabTax(2000000, 'new', 30).tax).toBe(200000)
  })
})

describe('Slab Tax — Old Regime', () => {
  it('zero income → zero tax', () => {
    expect(computeSlabTax(0, 'old', 30).tax).toBe(0)
  })

  it('income ₹3,00,000 old regime → ₹2,500 tax', () => {
    // 0-2.5L: 0%, 2.5-3L: 5% = 2500
    expect(computeSlabTax(300000, 'old', 30).tax).toBe(2500)
  })

  it('income ₹10,00,000 old regime → correct slab tax', () => {
    // 0-2.5L: 0%, 2.5-5L: 12500, 5-10L: 100000 → total 112500
    expect(computeSlabTax(1000000, 'old', 30).tax).toBe(112500)
  })
})

describe('Slab Tax — Senior Citizens', () => {
  it('senior (60+) ₹3,00,000 old regime → zero tax (exemption ₹3L)', () => {
    expect(computeSlabTax(300000, 'old', 65).tax).toBe(0)
  })

  it('senior ₹3,50,000 old regime → ₹2,500 tax', () => {
    // 3L exemption, 3-3.5L: 5% = 2500
    expect(computeSlabTax(350000, 'old', 65).tax).toBe(2500)
  })

  it('super senior (80+) ₹5,00,000 old regime → zero tax (exemption ₹5L)', () => {
    expect(computeSlabTax(500000, 'old', 82).tax).toBe(0)
  })
})
