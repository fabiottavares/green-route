import { useEffect, useMemo } from 'react'
import { useMap } from 'react-map-gl/maplibre'
import { boundsOf, type LngLat } from '@/lib/geo'
import { FIT_MAX_ZOOM } from './map-config'

interface FitBoundsProps {
  points: LngLat[]
  padding?: number
}

/** Move a câmera para enquadrar os pontos sempre que eles mudam. Não desenha nada. */
export function FitBounds({ points, padding = 64 }: FitBoundsProps) {
  const { current: map } = useMap()
  const bounds = useMemo(() => boundsOf(points), [points])

  useEffect(() => {
    if (!map || !bounds) return
    map.fitBounds(bounds, { padding, maxZoom: FIT_MAX_ZOOM, duration: 1200 })
  }, [map, bounds, padding])

  return null
}
