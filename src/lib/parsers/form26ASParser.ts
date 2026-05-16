import type { ParsedFormData, TDSEntry, AdvanceTaxPaid } from '../../store/types'

export function parseForm26ASText(text: string): ParsedFormData {
  const warnings: string[] = []
  const tdsEntries: TDSEntry[] = []
  const advanceTaxPaid: AdvanceTaxPaid[] = []

  // Parse Part A — TDS on salary and other income
  const partAMatches = text.matchAll(
    /([A-Z]{4}\d{5}[A-Z])\s+([^\n]+?)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)/g
  )
  for (const match of partAMatches) {
    const amount = parseFloat(match[5].replace(/,/g, ''))
    if (!isNaN(amount) && amount > 0) {
      tdsEntries.push({
        payerName: match[2].trim(),
        amount,
        category: 'salary',
      })
    }
  }

  // Parse advance tax / self-assessment tax payments (Part C, D)
  const advTaxMatches = text.matchAll(/(\d{2}\/\d{2}\/\d{4})\s+([\d,]+)\s+(?:Advance|Self.?Assessment)/gi)
  for (const match of advTaxMatches) {
    const amount = parseFloat(match[2].replace(/,/g, ''))
    if (!isNaN(amount) && amount > 0) {
      advanceTaxPaid.push({ date: match[1], amount })
    }
  }

  // Bank interest TDS (Part A - category 194A)
  const interestMatches = text.matchAll(/194A[^\n]*\n[^\n]*?([\d,]+)\s+([\d,]+)\s+([\d,]+)/g)
  for (const match of interestMatches) {
    const amount = parseFloat(match[3].replace(/,/g, ''))
    if (!isNaN(amount) && amount > 0) {
      tdsEntries.push({ payerName: 'Bank / NBFC', amount, category: 'bank_interest' })
    }
  }

  if (tdsEntries.length === 0) {
    warnings.push('Could not parse TDS entries from Form 26AS. Please enter TDS manually.')
  }

  return {
    source: 'form26as',
    confidence: tdsEntries.length > 0 ? 0.75 : 0.3,
    fields: {
      tdsEntries,
      advanceTaxPaid,
    },
    warnings,
  }
}
