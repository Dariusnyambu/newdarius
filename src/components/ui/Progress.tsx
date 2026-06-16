import { cn } from '@/lib/utils'

interface ProgressProps {
  value: number // 0–100
  className?: string
  color?: string
  height?: string
}

export function Progress({ value, className, color = '#D4AF37', height = '6px' }: ProgressProps) {
  return (
    <div className={cn('w-full bg-dark-border rounded-full overflow-hidden', className)} style={{ height }}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }}
      />
    </div>
  )
}
