import React from 'react'
import { Button } from './Button'
import { cn } from '../../lib/cn'

type Props = {
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export function EmptyState({ title, description, actionLabel, onAction, className }: Props) {
  return (
    <div className={cn('card p-8', className)}>
      <div className="flex items-start gap-4">
        <div className="grid h-11 w-11 place-items-center rounded-2xl border bg-muted">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
        </div>
        <div className="min-w-0">
          <div className="text-base font-semibold">{title}</div>
          {description ? <div className="mt-1 text-sm text-subtle">{description}</div> : null}
          {actionLabel && onAction ? (
            <div className="mt-4">
              <Button variant="secondary" onClick={onAction}>
                {actionLabel}
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
