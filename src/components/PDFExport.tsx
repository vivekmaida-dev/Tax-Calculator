import { useState } from 'react'
import type { TaxResult, TaxInputs } from '../store/types'
import { formatINR, formatPercent } from '../lib/formatters'

interface Props {
  result: TaxResult
  inputs: TaxInputs
}

export function PDFExport({ result, inputs }: Props) {
  const [generating, setGenerating] = useState(false)

  async function handleExport() {
    setGenerating(true)
    try {
      // Dynamic imports to keep bundle small
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import('jspdf'),
        import('html2canvas'),
      ])

      const element = document.getElementById('tax-summary')
      if (!element) return

      const canvas = await html2canvas(element, {
        backgroundColor: '#0F172A',
        scale: 1.5,
        useCORS: true,
      })

      const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' })
      const pageWidth = pdf.internal.pageSize.getWidth()
      const imgWidth = pageWidth - 20
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      const pageHeight = pdf.internal.pageSize.getHeight() - 20

      let heightLeft = imgHeight
      let position = 10

      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 10, position, imgWidth, imgHeight)
      heightLeft -= pageHeight

      while (heightLeft > 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 10, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      const name = inputs.name || 'Tax'
      pdf.save(`${name.replace(/\s+/g, '_')}_Tax_Summary_FY2025-26.pdf`)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={generating}
      title="Download Tax Summary PDF"
      className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-tertiary hover:bg-brand-teal hover:text-white text-tx-secondary rounded-lg text-xs font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
    >
      {generating ? (
        <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      ) : (
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )}
      {generating ? 'Generating…' : 'PDF'}
    </button>
  )
}
