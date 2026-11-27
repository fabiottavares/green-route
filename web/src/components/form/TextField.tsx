import { useId, type ComponentProps } from 'react'
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

interface TextFieldProps<T extends FieldValues>
  extends Omit<ComponentProps<'input'>, 'name' | 'value' | 'defaultValue' | 'onChange' | 'onBlur'> {
  control: Control<T>
  name: Path<T>
  label: string
  /** Dica exibida sob o campo enquanto ele não tem erro. */
  description?: string
}

/** Campo de texto do react-hook-form com rótulo, dica e erro ligados por `aria-*`. */
export function TextField<T extends FieldValues>({ control, name, label, description, ...inputProps }: TextFieldProps<T>) {
  const id = useId()
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid || undefined}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Input
            {...inputProps}
            {...field}
            id={id}
            aria-invalid={fieldState.invalid}
            aria-describedby={fieldState.invalid ? errorId : description ? descriptionId : undefined}
          />
          {fieldState.invalid ? (
            <FieldError id={errorId} errors={[fieldState.error]} />
          ) : (
            description && <FieldDescription id={descriptionId}>{description}</FieldDescription>
          )}
        </Field>
      )}
    />
  )
}
