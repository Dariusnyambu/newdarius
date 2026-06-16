import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  gold?: boolean
}

export function Card({ children, className, gold }: CardProps) {
  return (
    <div className={cn(
      'bg-dark-card border border-dark-border rounded-2xl p-5',
      gold && 'border-gold/20 shadow-gold',
      className
    )}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('flex items-center justify-between mb-4', className)}>{children}</div>
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h3 className={cn('text-sm font-semibold text-white/80 uppercase tracking-wider', className)}>{children}</h3>
}
