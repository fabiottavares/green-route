import { ChevronDown } from 'lucide-react'
import { useId, type ComponentProps } from 'react'
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { cn } from '@/lib/utils'

interface SelectFieldProps<T extends FieldValues>
  extends Omit<ComponentProps<'select'>, 'name' | 'value' | 'defaultValue' | 'onChange' | 'onBlur' | 'children'> {
  control: Control<T>
  name: Path<T>
  label: string
  options: readonly { value: string; label: string }[]
}

/**
 * Lista de opções do react-hook-form com rótulo e erro ligados por `aria-*`, no mesmo visual do `TextField`.
 * Usa o `<select>` nativo: no celular abre o seletor do sistema, que funciona bem no toque.
 */
export function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  options,
  className,
  ...selectProps
}: SelectFieldProps<T>) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid || undefined}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <div className="relative">
            <select
              {...selectProps}
              {...field}
              id={id}
              aria-invalid={fieldState.invalid}
              aria-describedby={fieldState.invalid ? errorId : undefined}
              className={cn(
                'h-8 w-full min-w-0 appearance-none rounded-lg border border-input bg-transparent py-1 pr-8 pl-2.5 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40',
                className,
              )}
            >
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
          {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}
