import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { StatusMessage } from '@/components/feedback/StatusMessage'
import { SubmitButton } from '@/components/form/SubmitButton'
import { TextField } from '@/components/form/TextField'
import { FieldGroup } from '@/components/ui/field'
import { describeLoginError } from './auth-errors'
import { loginSchema } from './auth-schemas'
import { useLogin } from './session'

interface LoginFormProps {
  /** Preenche o e-mail (ex.: logo depois do cadastro). */
  defaultEmail?: string
  /** Chamado com a sessão já relida; a tela decide para onde ir. */
  onSuccess: () => void
}

export function LoginForm({ defaultEmail = '', onSuccess }: LoginFormProps) {
  const login = useLogin()
  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: defaultEmail, password: '' },
  })

  const submit = form.handleSubmit((credentials) => login.mutate(credentials, { onSuccess }))

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <FieldGroup>
        <TextField control={form.control} name="email" label="E-mail" type="email" autoComplete="email" />
        <TextField
          control={form.control}
          name="password"
          label="Senha"
          type="password"
          autoComplete="current-password"
        />
      </FieldGroup>

      {login.isError && <StatusMessage tone="error">{describeLoginError(login.error)}</StatusMessage>}

      <SubmitButton pending={login.isPending}>{login.isPending ? 'Entrando…' : 'Entrar'}</SubmitButton>
    </form>
  )
}
