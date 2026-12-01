import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getRouteFindAll, postRouteCreate, type DomainRoute, type DomainRouteSchedule, type DtoCreateRouteRequest } from '@/api'
import { formatDate } from '@/lib/format-date'
import { toLngLatList, type LngLat } from '@/lib/geo'
import { routeKeys } from '@/lib/query-keys'
import { sortSchedules } from '@/lib/weekdays'

/** Rota da conta já pronta para a tela: campos garantidos e geometria no formato do mapa. */
export interface MyRoute {
  id: string
  name: string
  line: LngLat[]
  schedules: DomainRouteSchedule[]
  /** `27 de novembro de 2026`, ou `null` se a API não mandar a data. */
  createdAt: string | null
}

function toMyRoute(route: DomainRoute, index: number): MyRoute {
  return {
    id: route.id ?? `rota-${index}`,
    name: route.name || 'Rota sem nome',
    line: toLngLatList(route.geometry),
    schedules: sortSchedules(route.schedules),
    createdAt: formatDate(route.createdAt),
  }
}

const toMyRoutes = (routes: DomainRoute[]) => routes.map(toMyRoute)

/** `GET /route/find-all`: só as rotas da conta logada (a API filtra pelo cookie), mais novas primeiro. */
export function useMyRoutes() {
  return useQuery({
    queryKey: routeKeys.mine(),
    queryFn: ({ signal }) => getRouteFindAll({ signal }),
    select: toMyRoutes,
    staleTime: 60_000,
  })
}

/**
 * `POST /route/create`. Invalida `routeKeys.all`: a lista da conta e a busca pública da rota mais próxima.
 * A lista da conta, se já estiver em cache, é relida antes de o envio terminar: assim `/rotas`
 * já abre com a rota nova, sem mostrar por um instante a lista antiga.
 */
export function useCreateRoute() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (route: DtoCreateRouteRequest) => postRouteCreate(route),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: routeKeys.all }),
        queryClient.refetchQueries({ queryKey: routeKeys.mine() }),
      ]),
  })
}
