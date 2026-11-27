import type { ReactNode } from 'react'
import { Logo } from '@/components/brand/Logo'

/** Moldura comum das telas: cabeçalho com a marca e área de conteúdo. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b bg-card/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center px-4">
          <a href="/" className="text-lg" aria-label="RotaVerde, início">
            <Logo />
          </a>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
    </div>
  )
}
