import type { QueryClient } from '@tanstack/react-query'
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
  /** `GET /route/find-all`: as rotas da conta logada. */
  mine: () => [...routeKeys.all, 'mine'] as const,
}

export const accountKeys = {
  all: ['account'] as const,
  /** `GET /account`: a conta da sessão atual, ou `null` quando ninguém está logado. */
  session: () => [...accountKeys.all, 'session'] as const,
}

/** Dados que pertencem à conta logada (não à sessão em si). Toda chave nova desse tipo entra aqui. */
const accountScopedKeys = [routeKeys.mine()] as const

/**
 * Tira do cache os dados da conta quando a sessão termina (sair, sessão expirada) ou começa,
 * para que outra pessoa no mesmo navegador não veja, nem por um instante, as rotas de quem saiu.
 */
export function removeAccountData(queryClient: QueryClient) {
  for (const queryKey of accountScopedKeys) queryClient.removeQueries({ queryKey })
}
