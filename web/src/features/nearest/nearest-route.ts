import { skipToken, useQuery } from '@tanstack/react-query'
import { useCallback } from 'react'
import { getRouteNearest, type DomainNearestRoute, type DomainRouteSchedule } from '@/api'
import { apiErrorMessage } from '@/lib/api-error-message'
import { distanceInMeters, isLatLng, toLngLatList, type LatLng, type LngLat } from '@/lib/geo'
import { routeKeys } from '@/lib/query-keys'
import { sortSchedules } from '@/lib/weekdays'

/** Resposta de `GET /route/nearest` já pronta para a tela: campos garantidos e geometria no formato do mapa. */
export interface NearestRoute {
  name: string
  line: LngLat[]
  closestPoint: LatLng
  /** Distância em linha reta da pessoa até o ponto mais próximo da rota. */
  distanceMeters: number
  schedules: DomainRouteSchedule[]
}

function toNearestRoute({ route, closestPoint }: DomainNearestRoute, origin: LatLng): NearestRoute | null {
  const line = toLngLatList(route?.geometry)
  if (!route || line.length < 2 || !isLatLng(closestPoint)) return null
  return {
    name: route.name || 'Rota sem nome',
    line,
    closestPoint,
    distanceMeters: distanceInMeters(origin, closestPoint),
    schedules: sortSchedules(route.schedules),
  }
}

/** Busca a rota mais próxima de `origin`. Não dispara enquanto não houver localização. */
export function useNearestRoute(origin: LatLng | null) {
  const select = useCallback(
    (data: DomainNearestRoute) => (origin ? toNearestRoute(data, origin) : null),
    [origin],
  )

  return useQuery({
    queryKey: routeKeys.nearest(origin ?? undefined),
    queryFn: origin ? ({ signal }) => getRouteNearest(origin, { signal }) : skipToken,
    select,
    staleTime: 60_000,
  })
}

export const NEAREST_ROUTE_EMPTY_MESSAGE = 'Ainda não há rotas de coleta cadastradas.'

/** Mensagem para a pessoa, em português; o texto da API (em inglês) fica só no `ApiError`. */
export function describeNearestRouteError(error: unknown): string {
  return apiErrorMessage(
    error,
    { 404: NEAREST_ROUTE_EMPTY_MESSAGE },
    'Não foi possível buscar a rota mais próxima. Tente de novo em instantes.',
  )
}
