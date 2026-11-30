import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Cartão centralizado para telas de um formulário só (entrar, cadastro, nova rota).
 * `className` ajusta o cartão (ex.: `max-w-3xl` para um formulário com mapa).
 */
export function FormPanel({
  title,
  description,
  footer,
  className,
  children,
}: {
  title: string
  description?: ReactNode
  footer?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section className={cn('mx-auto flex w-full max-w-md flex-col gap-6 rounded-3xl border bg-card p-6 sm:p-8', className)}>
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl sm:text-3xl">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </header>
      {children}
      {footer && <footer className="text-sm text-muted-foreground">{footer}</footer>}
    </section>
  )
}
