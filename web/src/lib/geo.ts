import type { DomainCoordinate } from '@/api'

/** Coordenada completa, no formato da API (`{ latitude, longitude }`). */
export interface LatLng {
  latitude: number
  longitude: number
}

/** Par na ordem do MapLibre/GeoJSON: `[longitude, latitude]`. */
export type LngLat = [longitude: number, latitude: number]

/**
 * Os tipos gerados do Swagger deixam tudo opcional. Este guard é a única porta
 * entre o contrato da API e o resto do app, que trabalha com coordenadas completas.
 */
export function isLatLng(coordinate: DomainCoordinate | undefined): coordinate is LatLng {
  return Number.isFinite(coordinate?.latitude) && Number.isFinite(coordinate?.longitude)
}

/** API `{ latitude, longitude }` → MapLibre `[lng, lat]`. Com `fromLngLat`, as únicas conversões de ordem do front. */
export function toLngLat({ latitude, longitude }: LatLng): LngLat {
  return [longitude, latitude]
}

/** Converte a geometria da API descartando pontos incompletos. */
export function toLngLatList(coordinates: DomainCoordinate[] | undefined): LngLat[] {
  return (coordinates ?? []).filter(isLatLng).map(toLngLat)
}

/** MapLibre/terra-draw `[lng, lat]` → API `{ latitude, longitude }`. Conversão inversa de `toLngLat`. */
export function fromLngLat([longitude, latitude]: LngLat): LatLng {
  return { latitude, longitude }
}

/** Linha desenhada no mapa → geometria no formato da API. */
export function fromLngLatList(points: LngLat[]): LatLng[] {
  return points.map(fromLngLat)
}

const EARTH_RADIUS_METERS = 6_371_008.8
const toRadians = (degrees: number) => (degrees * Math.PI) / 180

/** Distância em linha reta (haversine), em metros. */
export function distanceInMeters(from: LatLng, to: LatLng): number {
  const dLat = toRadians(to.latitude - from.latitude)
  const dLng = toRadians(to.longitude - from.longitude)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(a))
}

const metersFormat = new Intl.NumberFormat('pt-BR', { style: 'unit', unit: 'meter', maximumFractionDigits: 0 })
const kilometersFormat = new Intl.NumberFormat('pt-BR', { style: 'unit', unit: 'kilometer', maximumFractionDigits: 1 })

/** `850 m`, `1,2 km`. */
export function formatDistance(meters: number): string {
  return meters < 1000 ? metersFormat.format(meters) : kilometersFormat.format(meters / 1000)
}

/** Retângulo `[sudoeste, nordeste]` que envolve os pontos, ou `null` se não houver pontos. */
export function boundsOf(points: LngLat[]): [LngLat, LngLat] | null {
  const [first, ...rest] = points
  if (!first) return null
  let [minLng, minLat] = first
  let [maxLng, maxLat] = first
  for (const [lng, lat] of rest) {
    minLng = Math.min(minLng, lng)
    minLat = Math.min(minLat, lat)
    maxLng = Math.max(maxLng, lng)
    maxLat = Math.max(maxLat, lat)
  }
  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ]
}
