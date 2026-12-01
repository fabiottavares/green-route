import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import './landing.css'

interface ProductShotProps {
  src: string
  alt: string
  /** Endereço exibido na barra do "navegador". */
  address: string
  /** Mostrado se a imagem não carregar (ex.: o GIF ainda não foi gravado). */
  fallback?: ReactNode
  /** `eager` para a imagem visível ao abrir a página. */
  loading?: 'eager' | 'lazy'
  className?: string
}

/** Captura de tela do produto dentro de uma moldura de navegador. */
export function ProductShot({ src, alt, address, fallback, loading = 'lazy', className }: ProductShotProps) {
  const [failed, setFailed] = useState(false)

  return (
    <div className={cn('overflow-hidden rounded-2xl border bg-card shadow-lg shadow-forest/10', className)}>
      <div className="flex items-center gap-2 border-b bg-muted/60 px-4 py-2.5" aria-hidden>
        <span className="size-2.5 rounded-full bg-material-plastic/70" />
        <span className="size-2.5 rounded-full bg-sun/80" />
        <span className="size-2.5 rounded-full bg-leaf/80" />
        <span className="ml-3 truncate rounded-md bg-background px-3 py-0.5 text-xs text-muted-foreground">
          {address}
        </span>
      </div>
      {failed && fallback ? (
        fallback
      ) : (
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          onError={() => setFailed(true)}
          className="block h-auto w-full"
        />
      )}
    </div>
  )
}

/**
 * Animação de uma rota sendo desenhada no mapa. Substitui o GIF de demonstração
 * enquanto `public/landing/criando-rota.gif` não existir.
 */
export function RouteDrawingIllustration() {
  return (
    <svg
      viewBox="0 0 640 400"
      role="img"
      aria-label="Ilustração: uma rota de coleta sendo desenhada no mapa, rua por rua"
      className="block h-auto w-full bg-muted/40"
    >
      <g className="stroke-border" strokeWidth="14" strokeLinecap="round" fill="none">
        <path d="M0 80 H640 M0 200 H640 M0 320 H640" />
        <path d="M100 0 V400 M260 0 V400 M420 0 V400 M560 0 V400" />
        <path d="M0 380 L300 0" strokeWidth="10" />
      </g>
      <path
        d="M100 320 V200 H260 V80 H420 V200 H560 V320"
        pathLength={1}
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="landing-draw-route stroke-route"
      />
      <g className="fill-route">
        <circle cx="100" cy="320" r="9" />
        <circle cx="260" cy="80" r="7" />
        <circle cx="420" cy="200" r="7" />
      </g>
      <g transform="translate(400 250)">
        <rect width="220" height="120" rx="16" className="fill-card stroke-border" strokeWidth="2" />
        <text x="18" y="34" className="fill-muted-foreground text-[13px]">
          Nova rota
        </text>
        <text x="18" y="60" className="fill-foreground text-[17px] font-extrabold">
          Coleta seletiva Centro
        </text>
        <text x="18" y="88" className="fill-muted-foreground text-[13px]">
          Seg, Qua · 08:00–11:00
        </text>
        <text x="18" y="108" className="fill-muted-foreground text-[13px]">
          Sex · 14:00–17:00
        </text>
      </g>
    </svg>
  )
}
