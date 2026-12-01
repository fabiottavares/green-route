const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' })

/** Data ISO da API → `27 de novembro de 2026`, ou `null` se faltar ou for inválida. */
export function formatDate(value: string | undefined): string | null {
  const date = value ? new Date(value) : null
  return date && !Number.isNaN(date.getTime()) ? dateFormat.format(date) : null
}
