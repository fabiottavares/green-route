import { GeolocateControl } from 'react-map-gl/maplibre'
import { BaseMap, LineDrawControl } from '@/components/map'
import type { LngLat } from '@/lib/geo'

interface RouteDrawMapProps {
  onChange: (points: LngLat[]) => void
  className?: string
}

/**
 * Mapa para desenhar o traçado da rota. Carregado sob demanda junto com o MapLibre e o terra-draw,
 * por isso o export default. O botão de localização leva o mapa até a pessoa, já que ele abre no Brasil inteiro.
 */
export default function RouteDrawMap({ onChange, className }: RouteDrawMapProps) {
  return (
    <BaseMap label="Mapa para desenhar o traçado da rota" className={className}>
      <GeolocateControl position="top-right" showAccuracyCircle={false} />
      <LineDrawControl onChange={onChange} />
    </BaseMap>
  )
}
