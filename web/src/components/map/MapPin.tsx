import { MapPin as PinIcon } from 'lucide-react'
import { Marker } from 'react-map-gl/maplibre'
import { toLngLat, type LatLng } from '@/lib/geo'

interface MapPinProps {
  position: LatLng
  /** `user`: onde a pessoa está. `collection`: ponto de coleta na rota. */
  variant: 'user' | 'collection'
  label: string
}

/** Marcador do app. As cores vêm dos tokens da marca, não do mapa. */
export function MapPin({ position, variant, label }: MapPinProps) {
  const [longitude, latitude] = toLngLat(position)

  return (
    <Marker longitude={longitude} latitude={latitude} anchor={variant === 'user' ? 'center' : 'bottom'}>
      {variant === 'user' ? (
        <span role="img" aria-label={label} title={label} className="relative flex size-5">
          <span className="absolute inset-0 animate-ping rounded-full bg-route/40 motion-reduce:animate-none" />
          <span className="relative size-5 rounded-full border-3 border-white bg-route shadow-md" />
        </span>
      ) : (
        <span role="img" aria-label={label} title={label} className="drop-shadow-md">
          <PinIcon className="size-9 fill-sun stroke-charcoal" strokeWidth={1.5} />
        </span>
      )}
    </Marker>
  )
}
