import type { CapitalGainEntry } from '../../../store/types'

let nextId = 1

function makeId() {
  return `cg-${nextId++}`
}

// Generic OCR-based capital gains parser
// Handles Zerodha, Groww, and other broker P&L statements
export function parseBrokerStatement(text: string, brokerHint?: string): {
  entries: CapitalGainEntry[]
  brokerDetected: string
  warnings: string[]
} {
  const warnings: string[] = []
  const entries: CapitalGainEntry[] = []
  const broker = detectBroker(text, brokerHint)

  if (broker === 'zerodha') {
    parseZerodha(text, entries)
  } else if (broker === 'groww') {
    parseGroww(text, entries)
  } else {
    parseGeneric(text, entries)
    if (entries.length === 0) {
      warnings.push('Could not automatically parse this broker statement. Please enter capital gains manually.')
    }
  }

  return { entries, brokerDetected: broker, warnings }
}

function detectBroker(text: string, hint?: string): string {
  if (hint) return hint.toLowerCase()
  if (/zerodha/i.test(text)) return 'zerodha'
  if (/groww/i.test(text)) return 'groww'
  if (/angel\s*one|angel\s*broking/i.test(text)) return 'angel_one'
  if (/icici\s*direct/i.test(text)) return 'icici_direct'
  if (/hdfc\s*securities/i.test(text)) return 'hdfc_sec'
  if (/upstox/i.test(text)) return 'upstox'
  if (/paytm\s*money/i.test(text)) return 'paytm_money'
  if (/kuvera/i.test(text)) return 'kuvera'
  return 'generic'
}

function parseZerodha(text: string, entries: CapitalGainEntry[]) {
  // Zerodha Tax P&L format: symbol, buy date, sell date, buy value, sell value, gain
  const lines = text.split('\n')
  for (const line of lines) {
    const parts = line.split(',').map((p) => p.trim())
    if (parts.length >= 6) {
      const buyDate = parseDateStr(parts[1])
      const sellDate = parseDateStr(parts[2])
      const buyVal = parseFloat(parts[3].replace(/,/g, ''))
      const sellVal = parseFloat(parts[4].replace(/,/g, ''))
      if (buyDate && sellDate && !isNaN(buyVal) && !isNaN(sellVal)) {
        entries.push({
          id: makeId(),
          assetClass: 'equity',
          description: parts[0],
          purchaseDate: buyDate,
          saleDate: sellDate,
          purchaseCost: buyVal,
          saleValue: sellVal,
        })
      }
    }
  }
}

function parseGroww(text: string, entries: CapitalGainEntry[]) {
  // Groww format similar to Zerodha
  parseZerodha(text, entries)
}

function parseGeneric(text: string, entries: CapitalGainEntry[]) {
  // Try to find date pairs with amounts
  const gainPattern = /(\d{2}[\/\-]\d{2}[\/\-]\d{4})[^\d]*([\d,]+\.\d{2})[^\d]*([\d,]+\.\d{2})/g
  const matches = text.matchAll(gainPattern)
  for (const match of matches) {
    const cost = parseFloat(match[2].replace(/,/g, ''))
    const sale = parseFloat(match[3].replace(/,/g, ''))
    entries.push({
      id: makeId(),
      assetClass: 'equity',
      description: 'Auto-detected gain',
      purchaseDate: new Date().toISOString().split('T')[0],
      saleDate: match[1],
      purchaseCost: cost,
      saleValue: sale,
    })
  }
}

function parseDateStr(raw: string): string | null {
  const parts = raw.split(/[\/\-]/)
  if (parts.length === 3) {
    const [d, m, y] = parts
    if (y.length === 4) return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
    if (d.length === 4) return `${d}-${m.padStart(2, '0')}-${y.padStart(2, '0')}`
  }
  return null
}
