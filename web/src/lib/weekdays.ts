import type { DomainRouteSchedule } from '@/api'

/**
 * Códigos da tabela `weekday` (seed do backend) na ordem da semana, com o rótulo exibido.
 * São os únicos valores aceitos em `weekdayCode`: um código fora desta lista quebra a FK
 * no banco e a API responde 500.
 */
const WEEKDAYS = {
  MONDAY: 'Segunda',
  TUESDAY: 'Terça',
  WEDNESDAY: 'Quarta',
  THURSDAY: 'Quinta',
  FRIDAY: 'Sexta',
  SATURDAY: 'Sábado',
  SUNDAY: 'Domingo',
} as const satisfies Record<string, string>

export type WeekdayCode = keyof typeof WEEKDAYS

/** Códigos na ordem da semana (tupla não vazia, pronta para `z.enum`). */
export const WEEKDAY_CODES = Object.keys(WEEKDAYS) as [WeekdayCode, ...WeekdayCode[]]

/** Opções para escolher o dia num formulário. */
export const WEEKDAY_OPTIONS: readonly { value: WeekdayCode; label: string }[] = WEEKDAY_CODES.map((code) => ({
  value: code,
  label: WEEKDAYS[code],
}))

export function weekdayLabel(code: string | undefined): string {
  return (code && WEEKDAYS[code as WeekdayCode]) || code || '—'
}

/** Dia seguinte, voltando a segunda depois de domingo. */
export function nextWeekday(code: WeekdayCode): WeekdayCode {
  return WEEKDAY_CODES[(WEEKDAY_CODES.indexOf(code) + 1) % WEEKDAY_CODES.length] ?? WEEKDAY_CODES[0]
}

/** Ordena horários por dia da semana e depois por início. */
export function sortSchedules(schedules: DomainRouteSchedule[] | undefined): DomainRouteSchedule[] {
  const order: readonly string[] = WEEKDAY_CODES
  const position = (code: string | undefined) => {
    const index = code ? order.indexOf(code) : -1
    return index === -1 ? order.length : index
  }
  return [...(schedules ?? [])].sort(
    (a, b) =>
      position(a.weekday?.code) - position(b.weekday?.code) ||
      (a.startAt ?? '').localeCompare(b.startAt ?? ''),
  )
}
