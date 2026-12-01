import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Logo } from '@/components/brand/Logo'

/**
 * Moldura comum das telas: cabeçalho com a marca e área de conteúdo.
 * `actions` ocupa o lado direito do cabeçalho (ex.: entrar/sair), assim o layout não conhece features.
 */
export function AppShell({ actions, children }: { actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b bg-card/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4">
          <Link to="/buscar" className="text-lg" aria-label="RotaVerde, início">
            <Logo />
          </Link>
          {actions}
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
    </div>
  )
}
