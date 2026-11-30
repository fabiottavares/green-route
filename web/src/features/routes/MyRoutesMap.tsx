import { useMemo } from 'react'
import { BaseMap, FitBounds, RouteLine } from '@/components/map'
import type { MyRoute } from './my-routes'

interface MyRoutesMapProps {
  routes: MyRoute[]
  className?: string
}

/** Todas as rotas da conta no mesmo mapa. Carregado sob demanda (MapLibre é pesado), por isso o export default. */
export default function MyRoutesMap({ routes, className }: MyRoutesMapProps) {
  const framing = useMemo(() => routes.flatMap((route) => route.line), [routes])

  return (
    <BaseMap label="Mapa com as suas rotas de coleta" className={className}>
      {routes.map((route) => (
        <RouteLine key={route.id} id={`my-route-${route.id}`} coordinates={route.line} />
      ))}
      <FitBounds points={framing} />
    </BaseMap>
  )
}
