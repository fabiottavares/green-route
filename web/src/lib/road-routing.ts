import type { LngLat } from '@/lib/geo'

/*
 * PROTÓTIPO: chama direto o servidor demo do OSRM, perfil `driving` (carro: respeita mão de rua,
 * não entra em rua de pedestre). O demo é só para teste: no máximo 1 requisição por segundo, sem
 * garantia de estar no ar. Em produção isto passa a chamar a API Go, que fala com um OSRM próprio.
 */
const OSRM_URL = 'https://router.project-osrm.org'
const PROFILE = 'driving'

/** Mesma precisão do desenho livre (6 casas ≈ 10 cm). */
const round = (value: number) => Math.round(value * 1e6) / 1e6
const roundPoint = ([lng, lat]: LngLat): LngLat => [round(lng), round(lat)]
const toParam = ([lng, lat]: LngLat) => `${lng},${lat}`

interface OsrmWaypoint {
  location: LngLat
  name: string
}

interface OsrmResponse {
  code: string
  message?: string
  waypoints?: OsrmWaypoint[]
  routes?: { distance: number; geometry: { coordinates: LngLat[] } }[]
}

export class RoadRoutingError extends Error {}

async function osrm(path: string, signal?: AbortSignal): Promise<OsrmResponse> {
  let response: Response
  try {
    response = await fetch(`${OSRM_URL}${path}`, { signal })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new RoadRoutingError('Não foi possível falar com o serviço de rotas. Tente de novo.')
  }
  const body = (await response.json().catch(() => null)) as OsrmResponse | null
  if (response.status === 429) throw new RoadRoutingError('Muitos pontos seguidos. Espere um instante e toque de novo.')
  if (!body) throw new RoadRoutingError('Resposta inválida do serviço de rotas.')
  return body
}

/** Leva o ponto para a rua mais próxima por onde o caminhão pode passar. */
export async function snapToRoad(point: LngLat, signal?: AbortSignal): Promise<LngLat> {
  const body = await osrm(`/nearest/v1/${PROFILE}/${toParam(point)}`, signal)
  const location = body.waypoints?.[0]?.location
  if (body.code !== 'Ok' || !location) throw new RoadRoutingError('Não achamos uma rua perto desse ponto.')
  return roundPoint(location)
}

export interface RoadSegment {
  /** Onde o destino foi parar depois de levado para a rua. */
  to: LngLat
  /** Caminho pelas ruas, do ponto de partida até `to`, inclusive. */
  coordinates: LngLat[]
  distance: number
}

/** Caminho de carro entre dois pontos, seguindo as ruas e a mão de cada uma. */
export async function routeBetween(from: LngLat, to: LngLat, signal?: AbortSignal): Promise<RoadSegment> {
  const body = await osrm(
    `/route/v1/${PROFILE}/${toParam(from)};${toParam(to)}?overview=full&geometries=geojson&steps=false`,
    signal,
  )
  const route = body.routes?.[0]
  const snappedTo = body.waypoints?.[1]?.location
  if (body.code !== 'Ok' || !route || !snappedTo) {
    throw new RoadRoutingError('Não achamos um caminho por ruas até esse ponto.')
  }
  return { to: roundPoint(snappedTo), coordinates: route.geometry.coordinates.map(roundPoint), distance: route.distance }
}
