import type { DomainRouteSchedule } from '@/api'

/** Códigos da tabela `weekday` (seed do backend) na ordem da semana, com o rótulo exibido. */
const WEEKDAYS = {
  MONDAY: 'Segunda',
  TUESDAY: 'Terça',
  WEDNESDAY: 'Quarta',
  THURSDAY: 'Quinta',
  FRIDAY: 'Sexta',
  SATURDAY: 'Sábado',
  SUNDAY: 'Domingo',
} as const satisfies Record<string, string>

const ORDER: readonly string[] = Object.keys(WEEKDAYS)

export function weekdayLabel(code: string | undefined): string {
  return (code && WEEKDAYS[code as keyof typeof WEEKDAYS]) || code || '—'
}

/** Ordena horários por dia da semana e depois por início. */
export function sortSchedules(schedules: DomainRouteSchedule[] | undefined): DomainRouteSchedule[] {
  const position = (code: string | undefined) => {
    const index = code ? ORDER.indexOf(code) : -1
    return index === -1 ? ORDER.length : index
  }
  return [...(schedules ?? [])].sort(
    (a, b) =>
      position(a.weekday?.code) - position(b.weekday?.code) ||
      (a.startAt ?? '').localeCompare(b.startAt ?? ''),
  )
}
