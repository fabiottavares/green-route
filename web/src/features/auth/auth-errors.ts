import { apiErrorMessage, hasStatus } from '@/lib/api-error-message'

const TRY_AGAIN = 'Tente de novo em instantes.'

export function describeLoginError(error: unknown): string {
  return apiErrorMessage(
    error,
    {
      400: 'Preencha e-mail e senha.',
      401: 'E-mail ou senha incorretos.',
    },
    `Não foi possível entrar agora. ${TRY_AGAIN}`,
  )
}

export const EMAIL_TAKEN_MESSAGE = 'Já existe uma conta com este e-mail.'

/** 409 vai para o campo de e-mail (ver `RegisterForm`); os demais aparecem no formulário. */
export function isEmailTakenError(error: unknown): boolean {
  return hasStatus(error, 409)
}

export function describeRegisterError(error: unknown): string {
  return apiErrorMessage(
    error,
    {
      400: 'Confira os dados: nome, e-mail e senha são obrigatórios.',
      409: EMAIL_TAKEN_MESSAGE,
    },
    `Não foi possível criar a conta agora. ${TRY_AGAIN}`,
  )
}
