import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api'

/** Erros 4xx são respostas definitivas da API (dado inválido, não encontrado); só 5xx e rede são tentados de novo. */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status < 500) return false
  return failureCount < 2
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: shouldRetry, refetchOnWindowFocus: false },
  },
})
