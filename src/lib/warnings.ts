import type { TaxInputs } from '../store/types'

export function generateWarnings(inputs: TaxInputs, tdsForm16: number, tds26AS: number): string[] {
  const warnings: string[] = []

  if (Math.abs(tdsForm16 - tds26AS) > 100) {
    warnings.push(
      `TDS mismatch: Your Form 16 shows ₹${tdsForm16.toLocaleString('en-IN')} but the government's 26AS record shows ₹${tds26AS.toLocaleString('en-IN')}. This can trigger a tax notice — verify with your employer.`
    )
  }

  if (inputs.hasESOPs) {
    warnings.push(
      'ESOP income: Verify that your ESOP perquisite (FMV on exercise date minus exercise price) is correctly shown in your Form 16. If not, contact your company HR.'
    )
  }

  if (inputs.properties.length > 2) {
    warnings.push(
      `You own ${inputs.properties.length} properties. Properties beyond 2 are treated as deemed let-out — imaginary rent is taxed even if the property is empty. Verify the municipal value used.`
    )
  }

  const totalEpfContrib = inputs.salary.employerEpfContribution ?? 0
  if (totalEpfContrib > 250000) {
    warnings.push(
      'Your EPF employee contribution exceeds ₹2.5 lakh. Interest earned on the excess is taxable and may NOT appear in your Form 16 — you must self-compute and declare it.'
    )
  }

  if (inputs.section89ArrearRelief && inputs.section89ArrearRelief > 0) {
    warnings.push(
      'IMPORTANT: You claimed Section 89(1) arrear relief. You MUST file Form 10E on the Income Tax portal BEFORE filing your ITR. Filing ITR first will result in the relief being denied.'
    )
  }

  if (inputs.foreignIncome > 0) {
    warnings.push(
      'Foreign income detected: You may need to file Form 67 BEFORE your ITR to claim foreign tax credit under DTAA. We strongly recommend consulting a CA for foreign income.'
    )
  }

  if (inputs.businessIncomes.some((b) => b.type === 'fo' || b.type === 'intraday')) {
    warnings.push(
      'F&O / intraday trading income detected: You must file ITR-3 (not ITR-1 or ITR-2). F&O is treated as business income, not capital gains.'
    )
  }

  if (inputs.hasVDA) {
    warnings.push(
      'Crypto/VDA income: Each coin\'s gain and loss is tracked separately. Losses from one coin cannot offset gains from another. Verify with your exchange\'s transaction history.'
    )
  }

  if (inputs.salary.employerNpsContribution > 750000) {
    warnings.push(
      'Your employer\'s combined contribution to EPF + NPS + superannuation exceeds ₹7.5 lakh. The excess is a taxable perquisite — verify with your employer\'s payroll team.'
    )
  }

  return warnings
}
