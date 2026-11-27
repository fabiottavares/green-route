import type { ReactNode } from 'react'

/** Cartão centralizado para telas de um formulário só (entrar, cadastro, senha). */
export function FormPanel({
  title,
  description,
  footer,
  children,
}: {
  title: string
  description?: ReactNode
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="mx-auto flex w-full max-w-md flex-col gap-6 rounded-3xl border bg-card p-6 sm:p-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl sm:text-3xl">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </header>
      {children}
      {footer && <footer className="text-sm text-muted-foreground">{footer}</footer>}
    </section>
  )
}
