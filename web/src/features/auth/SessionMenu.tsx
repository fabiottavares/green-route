import { Link } from '@tanstack/react-router'
import { Route, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LogoutButton } from './LogoutButton'
import { useSession } from './session'

const ACTIVE_LINK = { 'aria-current': 'page', className: 'bg-muted' } as const

/**
 * Ações de sessão do cabeçalho: "Entrar" para quem está deslogado; "Minhas rotas", "Minha conta" e "Sair"
 * para quem está logado. Em telas estreitas os links mostram só o ícone (o nome fica para leitores de tela).
 */
export function SessionMenu() {
  const { data: account, isPending } = useSession()

  // Enquanto `GET /account` não responde, não mostra nada para não piscar "Entrar" para quem está logado.
  if (isPending) return null

  if (!account) {
    return (
      <Button asChild variant="outline">
        <Link to="/entrar">Entrar</Link>
      </Button>
    )
  }

  return (
    <nav aria-label="Conta" className="flex items-center gap-1">
      <Button asChild variant="ghost">
        <Link to="/rotas" activeProps={ACTIVE_LINK}>
          <Route data-icon="inline-start" />
          <span className="max-sm:sr-only">Minhas rotas</span>
        </Link>
      </Button>
      <Button asChild variant="ghost">
        <Link to="/conta" activeProps={ACTIVE_LINK}>
          <UserRound data-icon="inline-start" />
          <span className="max-sm:sr-only">Minha conta</span>
        </Link>
      </Button>
      <LogoutButton variant="ghost" />
    </nav>
  )
}
