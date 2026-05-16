import { describe, it, expect } from 'vitest'
import { computeHPIncome, computeAllHPIncome } from '../lib/houseProperty'
import type { PropertyIncome } from '../store/types'

function selfOccupied(interest: number): PropertyIncome {
  return {
    id: 'p1',
    type: 'self_occupied',
    municipalTaxesPaid: 0,
    homeLoanInterest: interest,
  }
}

describe('Self-Occupied Property', () => {
  it('HP loss capped at ₹2L for self-occupied', () => {
    const result = computeHPIncome(selfOccupied(300000), false)
    expect(result.loss).toBeLessThanOrEqual(300000)
    expect(result.setOffThisYear).toBeLessThanOrEqual(200000)
    expect(result.carriedForward).toBeGreaterThanOrEqual(0)
  })

  it('HP interest ₹2L → exactly ₹2L set off', () => {
    const result = computeHPIncome(selfOccupied(200000), false)
    expect(result.setOffThisYear).toBe(200000)
    expect(result.carriedForward).toBe(0)
  })

  it('HP interest ₹4L for self-occupied → capped at ₹2L (no carry forward — cap enforced)', () => {
    // Self-occupied: interest CAPPED at ₹2L. So loss = ₹2L, setOff = ₹2L, carryFwd = 0
    const result = computeHPIncome(selfOccupied(400000), false)
    expect(result.interestOnLoan).toBe(200000)  // capped
    expect(result.setOffThisYear).toBe(200000)
    expect(result.carriedForward).toBe(0)
  })

  it('Let-out HP interest ₹4L → loss = ₹4L, ₹2L set off, ₹2L carried forward', () => {
    const letOut: PropertyIncome = {
      id: 'p2', type: 'let_out', annualRentReceived: 0,
      municipalTaxesPaid: 0, homeLoanInterest: 400000,
    }
    const result = computeHPIncome(letOut, false)
    expect(result.setOffThisYear).toBe(200000)
    expect(result.carriedForward).toBeGreaterThan(0)
  })
})

describe('New Regime HP Loss', () => {
  it('HP loss cannot be set off in new regime', () => {
    const result = computeAllHPIncome([selfOccupied(300000)], true)
    expect(result.setOffThisYear).toBe(0)
    expect(result.carriedForward).toBe(result.totalHPLoss)
  })
})
