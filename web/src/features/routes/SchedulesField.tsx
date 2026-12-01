import { Plus, Trash2 } from 'lucide-react'
import { useFieldArray, useWatch, type Control } from 'react-hook-form'
import { SelectField } from '@/components/form/SelectField'
import { TextField } from '@/components/form/TextField'
import { Button } from '@/components/ui/button'
import { FieldDescription, FieldLegend, FieldSet } from '@/components/ui/field'
import { nextWeekday, WEEKDAY_CODES, WEEKDAY_OPTIONS } from '@/lib/weekdays'
import type { CreateRouteValues, ScheduleValues } from './route-schemas'

/** Sugestão para a linha nova: o dia seguinte ao da última linha, com os mesmos horários. */
function suggestSchedule(last: ScheduleValues | undefined): ScheduleValues {
  if (!last) return { weekdayCode: WEEKDAY_CODES[0], startAt: '', endAt: '' }
  return { weekdayCode: nextWeekday(last.weekdayCode), startAt: last.startAt, endAt: last.endAt }
}

/** Horários da coleta (opcionais): uma linha por dia, com início e fim. */
export function SchedulesField({ control }: { control: Control<CreateRouteValues> }) {
  const { fields, append, remove } = useFieldArray({ control, name: 'schedules' })
  const schedules = useWatch({ control, name: 'schedules' })

  return (
    <FieldSet>
      <FieldLegend>Horários da coleta</FieldLegend>
      <FieldDescription>Opcional. Adicione um horário para cada dia em que a coleta passa.</FieldDescription>

      {fields.length > 0 && (
        <ol className="flex flex-col gap-3">
          {fields.map((field, index) => (
            <li key={field.id}>
              <fieldset className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-3 rounded-2xl border p-3 sm:grid-cols-[minmax(0,1fr)_8rem_8rem_auto]">
                <legend className="sr-only">Horário {index + 1}</legend>
                <div className="max-sm:col-span-2">
                  <SelectField control={control} name={`schedules.${index}.weekdayCode`} label="Dia" options={WEEKDAY_OPTIONS} />
                </div>
                <TextField control={control} name={`schedules.${index}.startAt`} label="Início" type="time" />
                <TextField control={control} name={`schedules.${index}.endAt`} label="Fim" type="time" />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-lg"
                  className="mt-6 text-muted-foreground max-sm:col-start-3 max-sm:row-start-1"
                  aria-label={`Remover horário ${index + 1}`}
                  onClick={() => remove(index)}
                >
                  <Trash2 />
                </Button>
              </fieldset>
            </li>
          ))}
        </ol>
      )}

      <Button type="button" variant="outline" className="self-start" onClick={() => append(suggestSchedule(schedules.at(-1)))}>
        <Plus data-icon="inline-start" />
        Adicionar horário
      </Button>
    </FieldSet>
  )
}
