/**
 * Cores da marca para APIs que não aceitam classes CSS (ex.: `paint` de camadas do MapLibre).
 * Lê as variáveis emitidas por `styles/brand.css`, que continua sendo a fonte única dos hex.
 */
export type BrandColor = 'forest' | 'leaf' | 'route' | 'sun' | 'sand' | 'charcoal'

export function brandColor(name: BrandColor): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()
}
