import type { DomainRouteSchedule } from '@/api'
import { cn } from '@/lib/utils'
import { weekdayLabel } from '@/lib/weekdays'

/** Dias e horários de uma rota, na ordem recebida (use `sortSchedules` antes). */
export function ScheduleList({
  schedules,
  emptyText,
  className,
}: {
  schedules: DomainRouteSchedule[]
  /** Texto quando não há horários. */
  emptyText: string
  className?: string
}) {
  if (schedules.length === 0) return <p className={cn('text-sm text-muted-foreground', className)}>{emptyText}</p>

  return (
    <ul className={cn('divide-y text-sm', className)}>
      {schedules.map((schedule, index) => (
        <li key={schedule.id ?? index} className="flex justify-between gap-4 py-1.5">
          <span>{weekdayLabel(schedule.weekday?.code)}</span>
          <span className="tabular-nums text-muted-foreground">
            {schedule.startAt} – {schedule.endAt}
          </span>
        </li>
      ))}
    </ul>
  )
}
