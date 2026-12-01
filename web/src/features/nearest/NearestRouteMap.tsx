import { useMemo } from 'react'
import { BaseMap, FitBounds, MapPin, RouteLine } from '@/components/map'
import { toLngLat, type LatLng } from '@/lib/geo'
import type { NearestRoute } from './nearest-route'

interface NearestRouteMapProps {
  origin: LatLng | null
  route: NearestRoute | null | undefined
  className?: string
}

/** Carregado sob demanda (MapLibre é pesado), por isso o export default. */
export default function NearestRouteMap({ origin, route, className }: NearestRouteMapProps) {
  const framing = useMemo(
    () => [...(origin ? [toLngLat(origin)] : []), ...(route?.line ?? [])],
    [origin, route],
  )

  return (
    <BaseMap label="Mapa com a rota de coleta mais próxima" className={className}>
      {route && (
        <>
          <RouteLine id="nearest-route" coordinates={route.line} />
          <MapPin position={route.closestPoint} variant="collection" label="Ponto mais próximo da rota" />
        </>
      )}
      {origin && <MapPin position={origin} variant="user" label="Você está aqui" />}
      <FitBounds points={framing} />
    </BaseMap>
  )
}
