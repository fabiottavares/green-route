import { Link, useLocation } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { StatusMessage } from '@/components/feedback/StatusMessage'
import { Button } from '@/components/ui/button'
import { MyRoutes } from '@/features/routes'

/** Tela `/rotas` (exige login): as rotas da conta. Mostra o aviso de sucesso ao voltar de `/rotas/nova`. */
export function RoutesPage() {
  const createdRouteName = useLocation({ select: (location) => location.state.createdRouteName })

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl sm:text-4xl">Minhas rotas</h1>
          <p className="text-muted-foreground">As rotas de coleta que você cadastrou.</p>
        </div>
        <Button asChild size="lg">
          <Link to="/rotas/nova">
            <Plus data-icon="inline-start" />
            Nova rota
          </Link>
        </Button>
      </header>

      {createdRouteName && <StatusMessage tone="success">Rota “{createdRouteName}” cadastrada.</StatusMessage>}

      <MyRoutes />
    </section>
  )
}
