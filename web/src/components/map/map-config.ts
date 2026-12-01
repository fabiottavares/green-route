import type { ColorScheme } from '@/hooks/useColorScheme'

/** Estilos vetoriais da OpenFreeMap: gratuitos, sem chave de API. Tons neutros para a rota se destacar. */
export const MAP_STYLES: Record<ColorScheme, string> = {
  light: 'https://tiles.openfreemap.org/styles/positron',
  dark: 'https://tiles.openfreemap.org/styles/dark',
}

/** Visão inicial antes de conhecer a localização do usuário: o Brasil inteiro. */
export const INITIAL_VIEW = { longitude: -51.9, latitude: -14.2, zoom: 3.4 }

/** Zoom máximo ao enquadrar pontos, para não colar a câmera numa rota curta. */
export const FIT_MAX_ZOOM = 16
