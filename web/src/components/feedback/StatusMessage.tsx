import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type StatusTone = 'info' | 'success' | 'error'

const TONE_CLASSES: Record<StatusTone, string> = {
  info: 'text-muted-foreground',
  success: 'border-leaf/40 bg-leaf/10 text-foreground',
  error: 'border-destructive/30 bg-destructive/10 text-destructive',
}

/** Aviso em caixa: erros são anunciados como `alert`, o resto como `status`. */
export function StatusMessage({
  tone = 'info',
  className,
  children,
}: {
  tone?: StatusTone
  className?: string
  children: ReactNode
}) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('rounded-2xl border p-4 text-sm', TONE_CLASSES[tone], className)}
    >
      {children}
    </p>
  )
}
