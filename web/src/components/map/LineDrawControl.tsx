import { Trash2, Undo2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useMap } from 'react-map-gl/maplibre'
import { TerraDraw, TerraDrawLineStringMode, TerraDrawModeUndoRedo, type HexColor } from 'terra-draw'
import { TerraDrawMapLibreGLAdapter } from 'terra-draw-maplibre-gl-adapter'
import { Button } from '@/components/ui/button'
import { brandColor, type BrandColor } from '@/lib/brand-colors'
import type { LngLat } from '@/lib/geo'

const MODE = 'linestring'

/** Casas decimais das coordenadas desenhadas (6 ≈ 10 cm). */
const COORDINATE_PRECISION = 6

interface LineDrawControlProps {
  /** Recebe os pontos marcados, na ordem, sempre que a linha muda (inclusive ao desfazer e limpar). */
  onChange: (points: LngLat[]) => void
}

const hex = (name: BrandColor) => brandColor(name) as HexColor

function samePoints(a: LngLat[], b: LngLat[]): boolean {
  return a.length === b.length && a.every(([lng, lat], i) => lng === b[i]?.[0] && lat === b[i]?.[1])
}

/**
 * Desenho de UMA linha no mapa com terra-draw, com botões de desfazer e limpar.
 * Deve ser filho de `BaseMap`. Não sabe o que a linha representa; só devolve os pontos.
 *
 * Cada clique ou toque acrescenta um ponto. A linha nunca é "concluída" no terra-draw: por padrão,
 * tocar perto do último ponto (ou dar Enter) concluiria a linha e o toque seguinte começaria outra.
 * Aqui quem encerra é o formulário que usa os pontos, o que funciona igual no mouse e no toque.
 * Enquanto desenha, o terra-draw mantém um último ponto provisório (o que segue o cursor);
 * ele fica fora do que é devolvido em `onChange`.
 */
export function LineDrawControl({ onChange }: LineDrawControlProps) {
  const { current: mapRef } = useMap()
  const drawRef = useRef<TerraDraw | null>(null)
  const syncRef = useRef<() => void>(() => {})
  const onChangeRef = useRef(onChange)
  const [pointCount, setPointCount] = useState(0)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    if (!mapRef) return
    const map = mapRef.getMap()

    const draw = new TerraDraw({
      adapter: new TerraDrawMapLibreGLAdapter({ map, coordinatePrecision: COORDINATE_PRECISION }),
      modes: [
        new TerraDrawLineStringMode({
          // 0 desliga o "toque no último ponto conclui a linha"; sem teclas de concluir/cancelar.
          pointerDistance: 0,
          keyEvents: null,
          showCoordinatePoints: true,
          styles: {
            lineStringColor: hex('route'),
            lineStringWidth: 5,
            coordinatePointColor: hex('sun'),
            coordinatePointWidth: 6,
            coordinatePointOutlineColor: hex('charcoal'),
            coordinatePointOutlineWidth: 2,
            closingPointColor: hex('sun'),
            closingPointWidth: 6,
            closingPointOutlineColor: hex('charcoal'),
            closingPointOutlineWidth: 2,
          },
        }),
      ],
      // Desfazer ponto a ponto enquanto a linha está sendo desenhada.
      undoRedo: { modeLevel: new TerraDrawModeUndoRedo() },
    })
    drawRef.current = draw

    let points: LngLat[] = []
    const sync = () => {
      if (!draw.enabled) return
      const line = draw.getSnapshot().find((feature) => feature.geometry.type === 'LineString')
      const coordinates = line?.geometry.type === 'LineString' ? (line.geometry.coordinates as LngLat[]) : []
      const committed = line?.properties.currentlyDrawing ? coordinates.slice(0, -1) : coordinates
      // Mover o cursor só mexe no ponto provisório: nada muda para quem usa os pontos.
      if (samePoints(committed, points)) return
      points = committed
      setPointCount(committed.length)
      onChangeRef.current(committed)
    }
    syncRef.current = sync

    const start = () => {
      draw.start()
      draw.setMode(MODE)
      draw.on('change', sync)
    }
    if (map.isStyleLoaded()) start()
    else map.once('style.load', start)

    return () => {
      map.off('style.load', start)
      drawRef.current = null
      syncRef.current = () => {}
      if (!draw.enabled) return
      draw.off('change', sync)
      try {
        draw.stop()
      } catch {
        // O mapa pode já ter sido desmontado (e levado as camadas do terra-draw junto).
      }
    }
  }, [mapRef])

  const undo = () => {
    const draw = drawRef.current
    if (!draw?.enabled) return
    draw.undo()
    syncRef.current()
  }

  const clear = () => {
    const draw = drawRef.current
    if (!draw?.enabled) return
    draw.clear()
    draw.clearUndoRedoHistory()
    syncRef.current()
  }

  return (
    <div role="group" aria-label="Desenho da linha" className="absolute top-3 left-3 z-10 flex gap-2">
      <Button type="button" variant="outline" size="lg" className="bg-card shadow-sm" onClick={undo} disabled={pointCount === 0}>
        <Undo2 data-icon="inline-start" />
        Desfazer
      </Button>
      <Button type="button" variant="outline" size="lg" className="bg-card shadow-sm" onClick={clear} disabled={pointCount === 0}>
        <Trash2 data-icon="inline-start" />
        Limpar
      </Button>
    </div>
  )
}
