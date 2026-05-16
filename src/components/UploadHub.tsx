import { useRef, useState } from 'react'
import { Card } from './Card'
import { useTaxStore } from '../store/taxStore'
import { parseForm16Text } from '../lib/parsers/form16Parser'
import { parseForm26ASText } from '../lib/parsers/form26ASParser'
import { parseBrokerStatement } from '../lib/parsers/brokerParsers/generic'

interface UploadCard {
  id: string
  title: string
  subtitle: string
  icon: string
  accept: string
  status: 'idle' | 'uploading' | 'done' | 'error'
  badge?: string
}

const UPLOAD_CARDS: UploadCard[] = [
  {
    id: 'form16',
    title: 'Upload Your Form 16',
    subtitle: 'Your employer gives you this PDF every April. Upload it and we fill everything automatically.',
    icon: '📄',
    accept: '.pdf',
    status: 'idle',
  },
  {
    id: 'form26as',
    title: 'Upload Form 26AS',
    subtitle: "The government's record of tax paid on your behalf. Download free from incometax.gov.in.",
    icon: '🏛️',
    accept: '.pdf,.txt',
    status: 'idle',
  },
  {
    id: 'ais',
    title: 'Upload AIS',
    subtitle: 'The government tracks ALL your financial activity. This file helps us find income you might have forgotten.',
    icon: '📊',
    accept: '.pdf,.json',
    status: 'idle',
  },
  {
    id: 'broker',
    title: 'Upload Capital Gains Statement',
    subtitle: 'Most brokers give you a Tax P&L PDF every year. This fills your entire investment section.',
    icon: '📈',
    accept: '.pdf,.csv,.xlsx',
    status: 'idle',
  },
  {
    id: 'rent',
    title: 'Upload Rent Receipts (Optional)',
    subtitle: 'If you pay rent, upload any receipt or just type your monthly rent below.',
    icon: '🏠',
    accept: '.pdf,.jpg,.jpeg,.png',
    status: 'idle',
  },
  {
    id: 'manual',
    title: "I'll Enter Everything Myself",
    subtitle: 'Go straight to the income form and fill in your details.',
    icon: '✏️',
    accept: '',
    status: 'idle',
  },
]

async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const bytes = new Uint8Array(arrayBuffer)
  // Convert to string for basic text extraction
  const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes)
  // Extract readable text
  const readable = text.replace(/[^\x20-\x7E\n\r\t₹]/g, ' ')
  return readable
}

export function UploadHub() {
  const { addParsedData, setStep } = useTaxStore()
  const [cards, setCards] = useState(UPLOAD_CARDS)
  const [messages, setMessages] = useState<string[]>([])
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({})

  function updateCard(id: string, status: UploadCard['status'], badge?: string) {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status, badge } : c))
    )
  }

  async function handleFile(cardId: string, file: File) {
    updateCard(cardId, 'uploading')
    try {
      const text = await extractTextFromPDF(file)

      if (cardId === 'form16') {
        const data = parseForm16Text(text)
        addParsedData(data)
        const msg = `✅ Form 16 processed (${Math.round(data.confidence * 100)}% confidence)`
        setMessages((m) => [...m, msg])
        if (data.warnings.length) {
          data.warnings.forEach((w) => setMessages((m) => [...m, `⚠️ ${w}`]))
        }
      } else if (cardId === 'form26as') {
        const data = parseForm26ASText(text)
        addParsedData(data)
        setMessages((m) => [...m, '✅ Form 26AS processed'])
      } else if (cardId === 'broker') {
        const result = parseBrokerStatement(text)
        addParsedData({
          source: 'broker',
          confidence: 0.7,
          fields: { capitalGains: result.entries },
          warnings: result.warnings,
        })
        setMessages((m) => [
          ...m,
          `✅ ${result.brokerDetected.replace('_', ' ')} statement: ${result.entries.length} transactions found`,
        ])
      }
      updateCard(cardId, 'done', '✓')
    } catch (e) {
      updateCard(cardId, 'error')
      setMessages((m) => [...m, `❌ Could not parse ${file.name}. Please try again or enter manually.`])
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-tx-primary mb-2">Upload Your Tax Documents</h2>
        <p className="text-tx-secondary">We'll extract all the information and fill the form for you automatically. Or{' '}
          <button type="button" onClick={() => setStep('income')} className="text-brand-teal underline underline-offset-2 hover:text-brand-tealDark transition-colors">skip this</button>
          {' '}and enter everything yourself.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {cards.map((card) => (
          <Card
            key={card.id}
            highlight={card.status === 'done'}
            onClick={card.id === 'manual' ? () => setStep('income') : undefined}
            className={`relative flex flex-col gap-3 min-h-[160px] transition-all ${card.status === 'uploading' ? 'opacity-70' : ''}`}
          >
            {card.badge && (
              <span className="absolute top-3 right-3 bg-success text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {card.badge}
              </span>
            )}
            <div className="text-3xl">{card.icon}</div>
            <div>
              <h3 className="text-sm font-semibold text-tx-primary mb-1">{card.title}</h3>
              <p className="text-xs text-tx-secondary leading-relaxed">{card.subtitle}</p>
            </div>
            {card.id !== 'manual' && (
              <>
                <input
                  ref={(el) => { inputRefs.current[card.id] = el }}
                  type="file"
                  accept={card.accept}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleFile(card.id, file)
                  }}
                />
                <button
                  type="button"
                  onClick={() => inputRefs.current[card.id]?.click()}
                  className="mt-auto text-xs bg-bg-tertiary hover:bg-brand-teal text-tx-secondary hover:text-white rounded-lg px-3 py-2 transition-colors"
                  disabled={card.status === 'uploading'}
                >
                  {card.status === 'uploading' ? 'Processing…' : card.status === 'done' ? 'Upload Another' : 'Choose File'}
                </button>
              </>
            )}
            {card.id === 'manual' && (
              <button
                type="button"
                onClick={() => setStep('income')}
                className="mt-auto text-xs bg-brand-teal hover:bg-brand-tealDark text-white rounded-lg px-3 py-2 transition-colors"
              >
                Start Here
              </button>
            )}
          </Card>
        ))}
      </div>

      {messages.length > 0 && (
        <div className="bg-bg-secondary border border-bg-tertiary rounded-xl p-4 mb-4 space-y-1">
          {messages.map((m, i) => (
            <p key={i} className="text-sm text-tx-secondary">{m}</p>
          ))}
        </div>
      )}

      {cards.some((c) => c.status === 'done') && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setStep('income')}
            className="bg-brand-teal hover:bg-brand-tealDark text-white rounded-xl px-8 py-3 font-medium transition-colors"
          >
            Continue to Review & Fill Details →
          </button>
        </div>
      )}
    </div>
  )
}
