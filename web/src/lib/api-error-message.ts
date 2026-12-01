import { ApiError } from '@/api'

/**
 * Traduz um erro de chamada à API numa mensagem em português para a pessoa.
 * O texto da API (em inglês) fica só no `ApiError`; aqui vale o status HTTP.
 * Erros de rede e status não listados caem em `fallback`.
 */
export function apiErrorMessage(
  error: unknown,
  messagesByStatus: Partial<Record<number, string>>,
  fallback: string,
): string {
  if (error instanceof ApiError) return messagesByStatus[error.status] ?? fallback
  return fallback
}

export function hasStatus(error: unknown, status: number): boolean {
  return error instanceof ApiError && error.status === status
}
