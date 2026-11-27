import { Loader2, LocateFixed } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Button } from '@/components/ui/button'
import { useGeolocation, type GeolocationState } from '@/hooks/useGeolocation'
import { cn } from '@/lib/utils'
import { describeNearestRouteError, NEAREST_ROUTE_EMPTY_MESSAGE, useNearestRoute } from './nearest-route'
import { NearestRouteDetails } from './NearestRouteDetails'

const NearestRouteMap = lazy(() => import('./NearestRouteMap'))

/** Mesmo tamanho para o mapa e para o espaço reservado enquanto o MapLibre carrega. */
const MAP_SIZE = 'h-[60svh] min-h-80 lg:h-[34rem]'

type Status = { tone: 'info' | 'error'; text: string } | null

function buttonLabel(geolocation: GeolocationState, searching: boolean): string {
  if (geolocation.status === 'locating') return 'Localizando…'
  if (searching) return 'Buscando rota…'
  return geolocation.status === 'located' ? 'Atualizar localização' : 'Usar minha localização'
}

/** Busca pública: localização do navegador → `GET /route/nearest` → rota e ponto no mapa. */
export function NearestRouteFinder() {
  const { state: geolocation, locate } = useGeolocation()
  const origin = geolocation.status === 'located' ? geolocation.position : null
  const nearest = useNearestRoute(origin)

  const searching = nearest.isFetching
  const busy = geolocation.status === 'locating' || searching

  let status: Status = null
  if (geolocation.status === 'idle') {
    status = { tone: 'info', text: 'Compartilhe sua localização para ver a rota de coleta mais perto de você.' }
  } else if (geolocation.status === 'error') {
    status = { tone: 'error', text: geolocation.message }
  } else if (nearest.isError) {
    status = { tone: 'error', text: describeNearestRouteError(nearest.error) }
  } else if (nearest.isSuccess && !nearest.data) {
    status = { tone: 'info', text: NEAREST_ROUTE_EMPTY_MESSAGE }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Suspense fallback={<div className={cn(MAP_SIZE, 'animate-pulse rounded-3xl border bg-muted')} />}>
        <NearestRouteMap origin={origin} route={nearest.data} className={MAP_SIZE} />
      </Suspense>

      <aside className="flex flex-col gap-4">
        <Button size="lg" onClick={locate} disabled={busy} className="w-full">
          {busy ? <Loader2 data-icon="inline-start" className="animate-spin" /> : <LocateFixed data-icon="inline-start" />}
          {buttonLabel(geolocation, searching)}
        </Button>

        {status && (
          <p
            role={status.tone === 'error' ? 'alert' : 'status'}
            className={cn(
              'rounded-2xl border p-4 text-sm',
              status.tone === 'error' ? 'border-destructive/30 bg-destructive/10 text-destructive' : 'text-muted-foreground',
            )}
          >
            {status.text}
          </p>
        )}

        {nearest.data && <NearestRouteDetails route={nearest.data} />}
      </aside>
    </div>
  )
}
