import { describe, it, expect } from 'vitest'
import { computeDeductions } from '../lib/deductions'
import type { Deductions } from '../store/types'

function emptyDeductions(): Deductions {
  return {
    sec80C: 0, sec80CCC: 0, sec80CCD1: 0, sec80CCD1B: 0, sec80CCD2: 0,
    sec80D_self: 0, sec80D_parents: 0, parentsAge60Plus: false,
    sec80DD: 0, sec80DDSevere: false, sec80DDB: 0, sec80DDBSenior: false,
    sec80E: 0, sec80EE: 0, sec80EEA: 0, sec80EEB: 0,
    sec80G: 0, sec80GG: 0, sec80RRB: 0, sec80TTA: 0, sec80TTB: 0,
    sec80U: 0, sec80USevere: false,
  }
}

describe('80C Limit', () => {
  it('80C capped at ₹1,50,000 even if input is ₹2,00,000', () => {
    const d = { ...emptyDeductions(), sec80C: 200000 }
    const result = computeDeductions(d, 'old', 30, 'private', 500000, 1000000)
    expect(result.results['80C']).toBe(150000)
  })

  it('80C sum of components capped at ₹1.5L', () => {
    const d = { ...emptyDeductions(), sec80C: 80000, sec80CCC: 80000, sec80CCD1: 80000 }
    const result = computeDeductions(d, 'old', 30, 'private', 500000, 1000000)
    expect(result.results['80C']).toBe(150000)
  })

  it('80CCD(1B) ₹50,000 is ADDITIONAL to 80C — not included in 80C cap', () => {
    const d = { ...emptyDeductions(), sec80C: 150000, sec80CCD1B: 50000 }
    const result = computeDeductions(d, 'old', 30, 'private', 500000, 1000000)
    expect(result.results['80C']).toBe(150000)
    expect(result.results['80CCD(1B)']).toBe(50000)
    expect(result.total).toBeGreaterThanOrEqual(200000)
  })
})

describe('New Regime Deduction Restrictions', () => {
  it('80C is 0 in new regime', () => {
    const d = { ...emptyDeductions(), sec80C: 150000 }
    const result = computeDeductions(d, 'new', 30, 'private', 500000, 1000000)
    expect(result.results['80C']).toBe(0)
  })

  it('80CCD(2) employer NPS is allowed in new regime', () => {
    const d = { ...emptyDeductions(), sec80CCD2: 50000 }
    const result = computeDeductions(d, 'new', 30, 'private', 500000, 1000000)
    expect(result.results['80CCD(2)']).toBeGreaterThan(0)
  })

  it('80D is 0 in new regime', () => {
    const d = { ...emptyDeductions(), sec80D_self: 25000 }
    const result = computeDeductions(d, 'new', 30, 'private', 500000, 1000000)
    expect(result.results['80D (self)']).toBe(0)
  })
})

describe('Senior Citizens', () => {
  it('80TTB allowed for 60+ instead of 80TTA', () => {
    const d = { ...emptyDeductions(), sec80TTA: 10000, sec80TTB: 50000 }
    const result = computeDeductions(d, 'old', 65, 'private', 500000, 1000000)
    expect(result.results['80TTB']).toBe(50000)
    expect(result.results['80TTA']).toBeUndefined()
  })

  it('80D parents senior limit ₹50,000 when parentsAge60Plus=true', () => {
    const d = { ...emptyDeductions(), sec80D_parents: 60000, parentsAge60Plus: true }
    const result = computeDeductions(d, 'old', 30, 'private', 500000, 1000000)
    expect(result.results['80D (parents)']).toBe(50000)
  })
})
