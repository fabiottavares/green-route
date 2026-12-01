import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { getAccount, postLogin, postLogout, postRegister, type DtoLoginRequest, type DtoRegisterRequest } from '@/api'
import { hasStatus } from '@/lib/api-error-message'
import { accountKeys, removeAccountData } from '@/lib/query-keys'

/**
 * `GET /account` é a única fonte de "está logado": `DomainAccount` = logado, `null` = deslogado.
 * O cookie é HttpOnly, então o front não tem outro jeito de saber. 401 (sem cookie ou token
 * inválido) e 404 (conta removida) são respostas normais de quem está deslogado, não erros.
 */
export const sessionQueryOptions = queryOptions({
  queryKey: accountKeys.session(),
  queryFn: async ({ signal }) => {
    try {
      return await getAccount({ signal })
    } catch (error) {
      if (hasStatus(error, 401) || hasStatus(error, 404)) return null
      throw error
    }
  },
  staleTime: 5 * 60_000,
})

export function useSession() {
  return useQuery(sessionQueryOptions)
}

/**
 * `POST /login` (204 + cookie). A sessão só é dada como aberta depois de reler `GET /account`.
 * Descarta dados de conta que tenham sobrado no cache (ex.: sessão anterior que expirou).
 */
export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (credentials: DtoLoginRequest) => postLogin(credentials),
    onSuccess: () => {
      removeAccountData(queryClient)
      return queryClient.invalidateQueries({ queryKey: accountKeys.session() })
    },
  })
}

/** `POST /register`. A API não abre sessão no cadastro (não devolve cookie). */
export function useRegister() {
  return useMutation({
    mutationFn: (account: DtoRegisterRequest) => postRegister(account),
  })
}

/**
 * `POST /logout` e volta para `/buscar`. Sai da tela antes de invalidar a sessão: assim o 401 da
 * releitura de `GET /account` acontece numa tela pública e não manda para `/entrar`.
 * Os dados da conta (ex.: "Minhas rotas") saem do cache para a próxima pessoa não vê-los.
 */
export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: () => postLogout(),
    onSuccess: async () => {
      await navigate({ to: '/buscar' })
      removeAccountData(queryClient)
      await queryClient.invalidateQueries({ queryKey: accountKeys.session() })
    },
  })
}
