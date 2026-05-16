interface CardProps {
  children: React.ReactNode
  className?: string
  highlight?: boolean
  onClick?: () => void
}

export function Card({ children, className = '', highlight, onClick }: CardProps) {
  return (
    <div
      className={`bg-bg-secondary border border-bg-tertiary rounded-2xl p-6 ${highlight ? 'ring-2 ring-brand-teal shadow-lg shadow-teal-900/20' : ''} ${onClick ? 'cursor-pointer hover:border-brand-teal transition-colors' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
