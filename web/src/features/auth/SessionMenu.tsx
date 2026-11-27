import { Link } from '@tanstack/react-router'
import { UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LogoutButton } from './LogoutButton'
import { useSession } from './session'

/** Ações de sessão do cabeçalho: "Entrar" para quem está deslogado; "Minha conta" e "Sair" para quem está logado. */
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
        <Link to="/conta" activeProps={{ 'aria-current': 'page', className: 'bg-muted' }}>
          <UserRound data-icon="inline-start" />
          Minha conta
        </Link>
      </Button>
      <LogoutButton variant="ghost" />
    </nav>
  )
}
