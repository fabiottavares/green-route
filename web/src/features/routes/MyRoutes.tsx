import { Link } from '@tanstack/react-router'
import { CalendarClock, Plus, Route } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { StatusMessage } from '@/components/feedback/StatusMessage'
import { MapPlaceholder } from '@/components/map/MapPlaceholder'
import { ScheduleList } from '@/components/schedule/ScheduleList'
import { Button } from '@/components/ui/button'
import { useMyRoutes, type MyRoute } from './my-routes'
import { describeMyRoutesError } from './route-errors'

const MyRoutesMap = lazy(() => import('./MyRoutesMap'))

/** Mesmo tamanho para o mapa e para o espaço reservado enquanto o MapLibre carrega. */
const MAP_SIZE = 'h-[50svh] min-h-72 lg:h-[34rem]'

function RouteCard({ route }: { route: MyRoute }) {
  return (
    <li className="flex flex-col gap-3 rounded-3xl border bg-card p-5">
      <header className="flex items-start gap-3">
        <Route className="mt-1 size-5 shrink-0 text-route" aria-hidden />
        <div>
          <h2 className="text-xl">{route.name}</h2>
          {route.createdAt && <p className="text-sm text-muted-foreground">Criada em {route.createdAt}</p>}
        </div>
      </header>
      <section className="flex flex-col gap-2">
        <h3 className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarClock className="size-4" aria-hidden />
          Horários da coleta
        </h3>
        <ScheduleList schedules={route.schedules} emptyText="Sem horários cadastrados." />
      </section>
    </li>
  )
}

function EmptyState() {
  return (
    <section className="flex flex-col items-start gap-4 rounded-3xl border bg-card p-6 sm:p-8">
      <h2 className="text-xl">Você ainda não cadastrou rotas</h2>
      <p className="text-muted-foreground">
        Desenhe o trajeto da coleta no mapa e informe os dias e horários em que ela passa.
      </p>
      <Button asChild size="lg">
        <Link to="/rotas/nova">
          <Plus data-icon="inline-start" />
          Cadastrar primeira rota
        </Link>
      </Button>
    </section>
  )
}

/** Rotas da conta logada: lista com nome, horários e data de criação, e as linhas num mapa. */
export function MyRoutes() {
  const routes = useMyRoutes()

  if (routes.isPending) return <StatusMessage>Carregando suas rotas…</StatusMessage>

  if (routes.isError) {
    return (
      <div className="flex flex-col items-start gap-4">
        <StatusMessage tone="error">{describeMyRoutesError(routes.error)}</StatusMessage>
        <Button variant="outline" onClick={() => void routes.refetch()} disabled={routes.isFetching}>
          Tentar de novo
        </Button>
      </div>
    )
  }

  if (routes.data.length === 0) return <EmptyState />

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <Suspense fallback={<MapPlaceholder className={MAP_SIZE} />}>
        <MyRoutesMap routes={routes.data} className={MAP_SIZE} />
      </Suspense>
      <ul aria-label="Suas rotas" className="flex flex-col gap-4 lg:max-h-[34rem] lg:overflow-y-auto">
        {routes.data.map((route) => (
          <RouteCard key={route.id} route={route} />
        ))}
      </ul>
    </div>
  )
}
