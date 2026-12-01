import { API_BASE_PATH } from './config'
import type { DtoErrorResponse } from './generated/model'

/**
 * Único ponto de saída HTTP do front. Todas as funções geradas pelo orval passam por aqui
 * (ver `orval.config.ts` → `mutator`), então base path, cookie e tratamento de erro
 * ficam centralizados e as telas nunca chamam `fetch` diretamente.
 */

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

type UnauthorizedListener = () => void
const unauthorizedListeners = new Set<UnauthorizedListener>()

/**
 * Permite que a camada de telas reaja a um 401 (ex.: redirecionar para `/entrar`)
 * sem que o cliente HTTP conheça o roteador. Retorna a função para cancelar a inscrição.
 */
export function onUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener)
  return () => {
    unauthorizedListeners.delete(listener)
  }
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined
  const text = await response.text()
  if (!text) return undefined
  return response.headers.get('content-type')?.includes('application/json') ? JSON.parse(text) : text
}

function errorMessage(body: unknown, response: Response): string {
  if (body && typeof body === 'object' && 'error' in body) {
    const { error } = body as DtoErrorResponse
    if (error) return error
  }
  return response.statusText || `HTTP ${response.status}`
}

/**
 * A API responde todo sucesso com JSON dentro de um envelope de uma chave
 * (`{ "nearest": {...} }`, `{ "route": {...} }`, `{ "routes": [...] }`), mas o Swagger declara
 * o objeto puro e é dele que vêm os tipos gerados. Desembrulhar aqui, no único ponto de saída
 * HTTP, alinha a resposta ao contrato sem espalhar `.nearest`/`.route` pelas features.
 * Se o backend passar a responder sem envelope, nada muda: só objetos de UMA chave cujo valor
 * é objeto ou array são desembrulhados, e nenhum modelo da API tem esse formato.
 */
function unwrapEnvelope(body: unknown): unknown {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return body
  const values = Object.values(body)
  const [inner] = values
  return values.length === 1 && inner !== null && typeof inner === 'object' ? inner : body
}

export async function httpClient<T>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_PATH}${url}`, {
    ...init,
    // O JWT vive no cookie HttpOnly `access_token`; ele só é enviado com credentials.
    credentials: 'include',
  })

  const body = await parseBody(response)

  if (!response.ok) {
    if (response.status === 401) unauthorizedListeners.forEach((listener) => listener())
    throw new ApiError(response.status, errorMessage(body, response))
  }

  return unwrapEnvelope(body) as T
}
