import { apiErrorMessage } from '@/lib/api-error-message'

const TRY_AGAIN = 'Tente de novo em instantes.'

/** O 401 não aparece aqui: o ouvinte global leva a pessoa a `/entrar`. */
export function describeCreateRouteError(error: unknown): string {
  return apiErrorMessage(
    error,
    { 400: 'A API recusou os dados da rota. Confira o nome, o traçado (pelo menos 2 pontos) e os horários (HH:MM).' },
    `Não foi possível salvar a rota agora. ${TRY_AGAIN}`,
  )
}

export function describeMyRoutesError(error: unknown): string {
  return apiErrorMessage(error, {}, `Não foi possível carregar suas rotas. ${TRY_AGAIN}`)
}
