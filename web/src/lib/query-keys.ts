import type { LatLng } from '@/lib/geo'

/**
 * Chaves do TanStack Query num só lugar, para que uma feature invalide o cache de outra
 * sem conhecê-la (ex.: criar rota invalida `routeKeys.all`, o que inclui a busca pública).
 */
export const routeKeys = {
  all: ['route'] as const,
  /** Sem coordenada: a chave da busca ainda sem localização (ou de todas as buscas, para invalidar). */
  nearest: (origin?: LatLng) =>
    origin ? ([...routeKeys.all, 'nearest', origin.latitude, origin.longitude] as const) : ([...routeKeys.all, 'nearest'] as const),
}

export const accountKeys = {
  all: ['account'] as const,
  /** `GET /account`: a conta da sessão atual, ou `null` quando ninguém está logado. */
  session: () => [...accountKeys.all, 'session'] as const,
}
