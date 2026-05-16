import { describe, it, expect } from 'vitest'
import { computeHRAExemption } from '../lib/salary'
import type { SalaryDetails } from '../store/types'

function makeSalary(overrides: Partial<SalaryDetails>): SalaryDetails {
  return {
    basic: 600000, da: 0, hraReceived: 240000, lta: 0,
    bonus: 0, otherAllowances: 0, childEducationAllowance: 0,
    hostelAllowance: 0, mealVoucherMonthly: 0, professionalTax: 0,
    perquisiteValue: 0, esopPerquisite: 0, employerEpfContribution: 0,
    employerNpsContribution: 0, rentPaid: 180000, city: 'Mumbai',
    isMetroCity: true, ...overrides,
  }
}

describe('HRA Exemption Formula', () => {
  it('metro city uses 50% of basic+DA', () => {
    const result = computeHRAExemption(makeSalary({ city: 'Mumbai' }))
    expect(result.isMetro).toBe(true)
    expect(result.metroPercent).toBe(50)
  })

  it('non-metro city uses 40% of basic+DA', () => {
    const result = computeHRAExemption(makeSalary({ city: 'Bengaluru' }))
    expect(result.isMetro).toBe(false)
    expect(result.metroPercent).toBe(40)
  })

  it('exempt amount is minimum of 3 values', () => {
    const salary = makeSalary({ basic: 600000, da: 0, hraReceived: 240000, rentPaid: 180000, city: 'Mumbai' })
    const result = computeHRAExemption(salary)
    // a = 240000, b = 50% of 600000 = 300000, c = 180000 - 10% of 600000 = 180000-60000=120000
    expect(result.exemptAmount).toBe(120000)
  })

  it('rent paid = 0 → HRA exemption = 0', () => {
    const result = computeHRAExemption(makeSalary({ rentPaid: 0 }))
    expect(result.exemptAmount).toBe(0)
  })

  it('Delhi NCR classified as metro', () => {
    const result = computeHRAExemption(makeSalary({ city: 'Delhi NCR' }))
    expect(result.isMetro).toBe(true)
  })

  it('Hyderabad is non-metro', () => {
    const result = computeHRAExemption(makeSalary({ city: 'Hyderabad' }))
    expect(result.isMetro).toBe(false)
  })
})
