import { create } from 'zustand'
import type { TaxInputs, TaxResult, ParsedFormData } from './types'
import { computeTax } from '../lib/taxEngine'

interface TaxStore {
  inputs: TaxInputs
  result: TaxResult | null
  expertMode: boolean
  step: 'upload' | 'income' | 'deductions' | 'results'
  parsedData: ParsedFormData[]
  selectedRegime: 'new' | 'old' | null

  setInputs: (inputs: Partial<TaxInputs>) => void
  setSalary: (salary: Partial<TaxInputs['salary']>) => void
  compute: () => void
  setStep: (step: TaxStore['step']) => void
  setExpertMode: (v: boolean) => void
  addParsedData: (data: ParsedFormData) => void
  setSelectedRegime: (regime: 'new' | 'old') => void
  reset: () => void
}

const defaultSalary: TaxInputs['salary'] = {
  basic: 0, da: 0, hraReceived: 0, lta: 0, bonus: 0,
  otherAllowances: 0, childEducationAllowance: 0, hostelAllowance: 0,
  mealVoucherMonthly: 0, professionalTax: 0, perquisiteValue: 0,
  esopPerquisite: 0, employerEpfContribution: 0, employerNpsContribution: 0,
  rentPaid: 0, city: '', isMetroCity: false,
}

const defaultDeductions: TaxInputs['deductions'] = {
  sec80C: 0, sec80CCC: 0, sec80CCD1: 0, sec80CCD1B: 0, sec80CCD2: 0,
  sec80D_self: 0, sec80D_parents: 0, parentsAge60Plus: false,
  sec80DD: 0, sec80DDSevere: false, sec80DDB: 0, sec80DDBSenior: false,
  sec80E: 0, sec80EE: 0, sec80EEA: 0, sec80EEB: 0,
  sec80G: 0, sec80GG: 0, sec80RRB: 0, sec80TTA: 0, sec80TTB: 0,
  sec80U: 0, sec80USevere: false,
}

export const defaultInputs: TaxInputs = {
  name: '', pan: '',
  residencyStatus: 'resident',
  age: 30,
  employerType: 'private',
  salary: defaultSalary,
  additionalSalaries: [],
  capitalGains: [],
  properties: [],
  businessIncomes: [],
  bankInterest: 0, dividendIncome: 0, familyPension: 0,
  lotteryWinnings: 0, onlineGamingWinnings: 0, giftsFromNonRelatives: 0,
  agriculturalIncome: 0, taxRefundInterest: 0, otherIncome: 0, foreignIncome: 0,
  deductions: defaultDeductions,
  tdsEntries: [],
  advanceTaxPaid: [],
  carryForwardLosses: [],
  section89ArrearRelief: 0,
  hasESOPs: false,
  hasVDA: false,
}

export const useTaxStore = create<TaxStore>((set, get) => ({
  inputs: defaultInputs,
  result: null,
  expertMode: false,
  step: 'upload',
  parsedData: [],
  selectedRegime: null,

  setInputs: (partial) =>
    set((state) => ({ inputs: { ...state.inputs, ...partial } })),

  setSalary: (partial) =>
    set((state) => ({
      inputs: { ...state.inputs, salary: { ...state.inputs.salary, ...partial } },
    })),

  compute: () => {
    try {
      const result = computeTax(get().inputs)
      set({ result })
    } catch (e) {
      console.error('Tax computation error:', e)
    }
  },

  setStep: (step) => set({ step }),
  setExpertMode: (expertMode) => set({ expertMode }),
  setSelectedRegime: (selectedRegime) => set({ selectedRegime }),

  addParsedData: (data) => {
    set((state) => {
      const parsedData = [...state.parsedData, data]
      // Merge parsed fields into inputs
      const merged = { ...state.inputs }
      if (data.fields.salary) {
        merged.salary = { ...merged.salary, ...data.fields.salary }
      }
      if (data.fields.tdsEntries?.length) {
        merged.tdsEntries = [...merged.tdsEntries, ...data.fields.tdsEntries]
      }
      if (data.fields.deductions) {
        merged.deductions = { ...merged.deductions, ...data.fields.deductions }
      }
      return { parsedData, inputs: merged }
    })
  },

  reset: () => set({ inputs: defaultInputs, result: null, step: 'upload', parsedData: [] }),
}))
