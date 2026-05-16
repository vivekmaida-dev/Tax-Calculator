import type { ParsedFormData, SalaryDetails } from '../../store/types'

// Extracts salary info from Form 16 text (Part A + Part B)
// Handles both text-based and OCR-extracted text

function extractAmount(text: string, patterns: RegExp[]): number {
  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match) {
      const raw = match[1].replace(/,/g, '').replace(/₹/g, '').trim()
      const val = parseFloat(raw)
      if (!isNaN(val)) return val
    }
  }
  return 0
}

function extractTAN(text: string): string {
  const match = text.match(/TAN[:\s]+([A-Z]{4}[0-9]{5}[A-Z])/i)
  return match ? match[1] : ''
}

function extractPAN(text: string, label = 'Employee'): string {
  const match = text.match(new RegExp(`${label}[^:]*PAN[:\\s]+([A-Z]{5}[0-9]{4}[A-Z])`, 'i'))
  if (match) return match[1]
  const general = text.match(/PAN[:\s]+([A-Z]{5}[0-9]{4}[A-Z])/i)
  return general ? general[1] : ''
}

export function parseForm16Text(text: string): ParsedFormData {
  const warnings: string[] = []
  let confidence = 0.7

  // Detect if scanned (low text density)
  const wordCount = text.split(/\s+/).length
  if (wordCount < 100) {
    confidence = 0.4
    warnings.push('This appears to be a scanned Form 16. Please verify all auto-filled values.')
  }

  const basic = extractAmount(text, [
    /Basic\s+Salary[:\s]+([\d,]+)/i,
    /Basic[:\s]+([\d,]+)/i,
  ])

  const da = extractAmount(text, [
    /Dearness\s+Allowance[:\s]+([\d,]+)/i,
    /D\.?A\.?[:\s]+([\d,]+)/i,
  ])

  const hra = extractAmount(text, [
    /House\s+Rent\s+Allowance[:\s]+([\d,]+)/i,
    /H\.?R\.?A\.?[:\s]+([\d,]+)/i,
  ])

  const lta = extractAmount(text, [
    /Leave\s+Travel\s+(Allowance|Concession)[:\s]+([\d,]+)/i,
    /L\.?T\.?A\.?[:\s]+([\d,]+)/i,
  ])

  const bonus = extractAmount(text, [
    /Bonus[:\s]+([\d,]+)/i,
    /Performance\s+Pay[:\s]+([\d,]+)/i,
    /Variable\s+Pay[:\s]+([\d,]+)/i,
  ])

  const grossSalary = extractAmount(text, [
    /Gross\s+Salary[:\s]+([\d,]+)/i,
    /Gross\s+Total\s+Salary[:\s]+([\d,]+)/i,
  ])

  const tdsDeducted = extractAmount(text, [
    /(?:Total\s+)?Tax\s+Deducted[:\s]+([\d,]+)/i,
    /TDS[:\s]+([\d,]+)/i,
    /(?:Tax\s+)?Deducted\s+at\s+Source[:\s]+([\d,]+)/i,
  ])

  const employerName = (() => {
    const match = text.match(/(?:Name\s+of\s+Employer|Employer\s+Name)[:\s]+([^\n\r]{3,50})/i)
    return match ? match[1].trim() : 'Unknown Employer'
  })()

  const sec80C = extractAmount(text, [
    /80C[:\s]+([\d,]+)/i,
    /P\.?F\.?\s+(?:Own\s+Contribution)?[:\s]+([\d,]+)/i,
  ])

  const sec80D = extractAmount(text, [
    /80D[:\s]+([\d,]+)/i,
    /Medical\s+Insurance[:\s]+([\d,]+)/i,
  ])

  const perquisites = extractAmount(text, [
    /Perquisites?[:\s]+([\d,]+)/i,
    /Value\s+of\s+Perquisites?[:\s]+([\d,]+)/i,
  ])

  const tan = extractTAN(text)
  const pan = extractPAN(text, 'Employee')

  if (grossSalary > 0 && basic === 0) {
    warnings.push(
      'Could not extract salary breakdown from Form 16. Gross salary was found but individual components were not. Please verify.'
    )
  }

  const salary: Partial<SalaryDetails> = {
    basic: basic || (grossSalary > 0 ? Math.round(grossSalary * 0.4) : 0),
    da: da,
    hraReceived: hra,
    lta: lta,
    bonus: bonus,
    perquisiteValue: perquisites,
  }

  return {
    source: 'form16',
    confidence,
    fields: {
      name: '',
      pan,
      salary: salary as SalaryDetails,
      deductions: {
        sec80C, sec80CCC: 0, sec80CCD1: 0, sec80CCD1B: 0, sec80CCD2: 0,
        sec80D_self: sec80D, sec80D_parents: 0, parentsAge60Plus: false,
        sec80DD: 0, sec80DDSevere: false, sec80DDB: 0, sec80DDBSenior: false,
        sec80E: 0, sec80EE: 0, sec80EEA: 0, sec80EEB: 0,
        sec80G: 0, sec80GG: 0, sec80RRB: 0, sec80TTA: 0, sec80TTB: 0,
        sec80U: 0, sec80USevere: false,
      },
      tdsEntries: tdsDeducted > 0 ? [{
        payerName: employerName,
        amount: tdsDeducted,
        category: 'salary',
      }] : [],
    },
    warnings,
  }
}
