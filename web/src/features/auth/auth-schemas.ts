import { z } from 'zod'
import type { DtoLoginRequest, DtoRegisterRequest } from '@/api'

/*
 * Mesmas regras de `AccountService` (internal/service/account_service.go), nada além:
 * - login: e-mail (após trim) e senha não vazios;
 * - cadastro: nome e e-mail não vazios após trim; senha com 8 a 72 bytes. O Go mede
 *   `len(password)` em bytes e o bcrypt recusa mais de 72 bytes (a API responderia 500).
 * O backend não valida o formato do e-mail, então o front também não.
 * `satisfies` amarra cada schema ao tipo de request gerado do Swagger.
 */

const utf8 = new TextEncoder()
const byteLength = (value: string) => utf8.encode(value).length

export const PASSWORD_MIN_BYTES = 8
export const PASSWORD_MAX_BYTES = 72

const email = z.string().trim().min(1, 'Informe seu e-mail.')

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Informe sua senha.'),
}) satisfies z.ZodType<Required<DtoLoginRequest>>

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Informe seu nome.'),
  email,
  password: z
    .string()
    .refine((value) => byteLength(value) >= PASSWORD_MIN_BYTES, `A senha precisa ter pelo menos ${PASSWORD_MIN_BYTES} caracteres.`)
    .refine((value) => byteLength(value) <= PASSWORD_MAX_BYTES, `A senha pode ter no máximo ${PASSWORD_MAX_BYTES} caracteres.`),
}) satisfies z.ZodType<Required<DtoRegisterRequest>>

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
