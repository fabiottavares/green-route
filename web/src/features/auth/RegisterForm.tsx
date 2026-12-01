import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { StatusMessage } from '@/components/feedback/StatusMessage'
import { SubmitButton } from '@/components/form/SubmitButton'
import { TextField } from '@/components/form/TextField'
import { FieldGroup } from '@/components/ui/field'
import { describeRegisterError, EMAIL_TAKEN_MESSAGE, isEmailTakenError } from './auth-errors'
import { PASSWORD_MIN_BYTES, registerSchema } from './auth-schemas'
import { useRegister } from './session'

interface RegisterFormProps {
  /** Recebe o e-mail como a API gravou (minúsculo, sem espaços). */
  onSuccess: (email: string) => void
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const registration = useRegister()
  const form = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '' },
  })

  const submit = form.handleSubmit((values) =>
    registration.mutate(values, {
      onSuccess: (account) => onSuccess(account.email ?? values.email),
      onError: (error) => {
        if (isEmailTakenError(error)) form.setError('email', { message: EMAIL_TAKEN_MESSAGE }, { shouldFocus: true })
      },
    }),
  )

  // O 409 já aparece no campo de e-mail; os demais erros ficam no formulário.
  const formError = registration.isError && !isEmailTakenError(registration.error)

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <FieldGroup>
        <TextField control={form.control} name="name" label="Nome" autoComplete="name" />
        <TextField control={form.control} name="email" label="E-mail" type="email" autoComplete="email" />
        <TextField
          control={form.control}
          name="password"
          label="Senha"
          type="password"
          autoComplete="new-password"
          description={`Pelo menos ${PASSWORD_MIN_BYTES} caracteres.`}
        />
      </FieldGroup>

      {formError && <StatusMessage tone="error">{describeRegisterError(registration.error)}</StatusMessage>}

      <SubmitButton pending={registration.isPending}>
        {registration.isPending ? 'Criando conta…' : 'Criar conta'}
      </SubmitButton>
    </form>
  )
}
