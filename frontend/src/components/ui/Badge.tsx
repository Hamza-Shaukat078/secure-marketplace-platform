import React from 'react'
import { cn } from '../../lib/cn'

type Variant = 'neutral' | 'success' | 'warning' | 'danger'

type Props = React.HTMLAttributes<HTMLSpanElement> & {
  variant?: Variant
}

const variantClass: Record<Variant, string> = {
  neutral: 'bg-muted text-subtle border-border',
  success: 'bg-success/10 text-success border-success/25',
  warning: 'bg-warning/10 text-warning border-warning/25',
  danger: 'bg-danger/10 text-danger border-danger/25',
}

export function Badge({ className, variant = 'neutral', ...props }: Props) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium border', variantClass[variant], className)}
      {...props}
    />
  )
}
