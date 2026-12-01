import { cn } from '@/lib/utils'

/**
 * Espaço do mapa enquanto o MapLibre (carregado sob demanda) não chega. Fica fora do `index.ts`
 * de `components/map` de propósito: é importado por telas que não podem puxar o MapLibre.
 */
export function MapPlaceholder({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-3xl border bg-muted', className)} />
}
