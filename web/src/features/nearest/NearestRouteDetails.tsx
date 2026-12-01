import { CalendarClock, Footprints, Route } from 'lucide-react'
import { ScheduleList } from '@/components/schedule/ScheduleList'
import { formatDistance } from '@/lib/geo'
import type { NearestRoute } from './nearest-route'

export function NearestRouteDetails({ route }: { route: NearestRoute }) {
  return (
    <article className="flex flex-col gap-4 rounded-3xl border bg-card p-5" aria-live="polite">
      <header className="flex items-start gap-3">
        <Route className="mt-1 size-5 shrink-0 text-route" aria-hidden />
        <div>
          <p className="text-sm text-muted-foreground">Rota mais próxima</p>
          <h2 className="text-xl">{route.name}</h2>
        </div>
      </header>

      <p className="flex items-center gap-3">
        <Footprints className="size-5 shrink-0 text-leaf" aria-hidden />
        <span>
          <strong>{formatDistance(route.distanceMeters)}</strong> até o ponto mais próximo
        </span>
      </p>

      <section className="flex flex-col gap-2">
        <h3 className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarClock className="size-4" aria-hidden />
          Horários da coleta
        </h3>
        <ScheduleList schedules={route.schedules} emptyText="Esta rota ainda não tem horários cadastrados." />
      </section>
    </article>
  )
}
