import { useMemo } from 'react'
import type { Feature, LineString } from 'geojson'
import { Layer, Source } from 'react-map-gl/maplibre'
import { brandColor } from '@/lib/brand-colors'
import type { LngLat } from '@/lib/geo'

interface RouteLineProps {
  /** Identificador único no mapa (vira o id da source e das camadas). */
  id: string
  coordinates: LngLat[]
}

/** Desenha uma rota (LineString) no mapa, com contorno para manter contraste em qualquer estilo. */
export function RouteLine({ id, coordinates }: RouteLineProps) {
  const data = useMemo<Feature<LineString>>(
    () => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } }),
    [coordinates],
  )
  const colors = useMemo(() => ({ line: brandColor('route'), casing: brandColor('sand') }), [])

  if (coordinates.length < 2) return null

  return (
    <Source id={id} type="geojson" data={data}>
      <Layer
        id={`${id}-casing`}
        type="line"
        layout={{ 'line-cap': 'round', 'line-join': 'round' }}
        paint={{ 'line-color': colors.casing, 'line-width': 9 }}
      />
      <Layer
        id={`${id}-line`}
        type="line"
        layout={{ 'line-cap': 'round', 'line-join': 'round' }}
        paint={{ 'line-color': colors.line, 'line-width': 5 }}
      />
    </Source>
  )
}
