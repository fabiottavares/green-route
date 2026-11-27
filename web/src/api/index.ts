// Fachada pública da camada de API: features importam de `@/api`, nunca de `generated/`.
export * from './generated/endpoints'
export type * from './generated/model'
export { ApiError, onUnauthorized } from './http-client'
