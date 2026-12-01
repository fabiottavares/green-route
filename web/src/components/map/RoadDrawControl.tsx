import { LoaderCircle, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Marker, useMap, type MapMouseEvent } from 'react-map-gl/maplibre'
import { Button } from '@/components/ui/button'
import type { LngLat } from '@/lib/geo'
import { RoadRoutingError, routeBetween, snapToRoad } from '@/lib/road-routing'
import { RouteLine } from './RouteLine'

interface RoadDrawControlProps {
  /** Recebe o traçado completo (já seguindo as ruas) sempre que ele muda, inclusive ao desfazer e limpar. */
  onChange: (points: LngLat[]) => void
}

interface DrawState {
  /** Pontos que a pessoa marcou, já levados para a rua. */
  waypoints: LngLat[]
  /** `segments[i]` liga `waypoints[i]` a `waypoints[i + 1]` pelas ruas. */
  segments: LngLat[][]
}

const EMPTY: DrawState = { waypoints: [], segments: [] }

/** Emenda os trechos sem repetir o ponto de junção. */
function joinSegments({ waypoints, segments }: DrawState): LngLat[] {
  if (segments.length === 0) return waypoints.slice(0, 1)
  const path: LngLat[] = []
  for (const segment of segments) {
    for (const point of segment) {
      const last = path[path.length - 1]
      if (last && last[0] === point[0] && last[1] === point[1]) continue
      path.push(point)
    }
  }
  return path
}

/**
 * PROTÓTIPO do desenho que segue as ruas. Deve ser filho de `BaseMap`.
 *
 * Cada toque marca um ponto; o trecho desde o ponto anterior é pedido ao serviço de rotas e vem
 * pelas ruas, respeitando a mão. Tocar em cima de uma casa leva o ponto para a rua mais próxima.
 * Enquanto um trecho é calculado, novos toques são ignorados.
 */
export function RoadDrawControl({ onChange }: RoadDrawControlProps) {
  const { current: mapRef } = useMap()
  const [state, setState] = useState<DrawState>(EMPTY)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const stateRef = useRef(state)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const commit = (next: DrawState) => {
    stateRef.current = next
    setState(next)
    onChangeRef.current(joinSegments(next))
  }

  useEffect(() => {
    if (!mapRef) return
    const map = mapRef.getMap()
    const canvas = map.getCanvas()
    canvas.style.cursor = 'crosshair'

    const handleClick = async (event: MapMouseEvent) => {
      if (abortRef.current) return
      const controller = new AbortController()
      abortRef.current = controller
      setPending(true)
      setError(null)

      const clicked: LngLat = [event.lngLat.lng, event.lngLat.lat]
      const current = stateRef.current
      const last = current.waypoints[current.waypoints.length - 1]
      try {
        if (!last) {
          const snapped = await snapToRoad(clicked, controller.signal)
          commit({ waypoints: [snapped], segments: [] })
        } else {
          const segment = await routeBetween(last, clicked, controller.signal)
          commit({
            waypoints: [...current.waypoints, segment.to],
            segments: [...current.segments, segment.coordinates],
          })
        }
      } catch (caught) {
        if (controller.signal.aborted) return
        setError(caught instanceof RoadRoutingError ? caught.message : 'Erro inesperado ao calcular o caminho.')
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null
          setPending(false)
        }
      }
    }

    map.on('click', handleClick)
    return () => {
      map.off('click', handleClick)
      canvas.style.cursor = ''
      abortRef.current?.abort()
      abortRef.current = null
    }
  }, [mapRef])

  /** Cancela o trecho em cálculo, se houver. */
  const cancelPending = () => {
    abortRef.current?.abort()
    abortRef.current = null
    setPending(false)
    setError(null)
  }

  const undo = () => {
    if (pending) return cancelPending()
    const { waypoints, segments } = stateRef.current
    commit({ waypoints: waypoints.slice(0, -1), segments: segments.slice(0, -1) })
  }

  const clear = () => {
    cancelPending()
    commit(EMPTY)
  }

  const path = joinSegments(state)
  const hasSomething = state.waypoints.length > 0 || pending

  return (
    <>
      <RouteLine id="road-draw" coordinates={path} />

      {state.waypoints.map(([longitude, latitude], index) => (
        <Marker key={`${index}-${longitude}-${latitude}`} longitude={longitude} latitude={latitude} anchor="center">
          <span
            aria-hidden
            className={
              index === 0
                ? 'block size-4 rounded-full border-2 border-charcoal bg-route shadow-sm'
                : 'block size-3.5 rounded-full border-2 border-charcoal bg-sun shadow-sm'
            }
          />
        </Marker>
      ))}

      <div role="group" aria-label="Desenho da linha" className="absolute top-3 left-3 z-10 flex flex-col items-start gap-2">
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="lg" className="bg-card shadow-sm" onClick={undo} disabled={!hasSomething}>
            <Undo2 data-icon="inline-start" />
            Desfazer
          </Button>
          <Button type="button" variant="outline" size="lg" className="bg-card shadow-sm" onClick={clear} disabled={!hasSomething}>
            <Trash2 data-icon="inline-start" />
            Limpar
          </Button>
        </div>
        <div aria-live="polite" className="contents">
          {pending && (
            <span className="flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-sm shadow-sm">
              <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
              Calculando caminho…
            </span>
          )}
          {error && !pending && (
            <span className="max-w-64 rounded-2xl bg-card px-3 py-1.5 text-sm text-destructive shadow-sm">{error}</span>
          )}
        </div>
      </div>
    </>
  )
}
