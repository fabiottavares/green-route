import { getRouteApi, Link, useNavigate } from '@tanstack/react-router'
import { FormPanel } from '@/components/layout/FormPanel'
import { RegisterForm } from '@/features/auth'

const route = getRouteApi('/_guest/cadastro')

/** Tela `/cadastro` (pública). A API não abre sessão no cadastro, então segue para `/entrar`. */
export function RegisterPage() {
  const { redirect } = route.useSearch()
  const navigate = useNavigate()

  return (
    <FormPanel
      title="Criar conta"
      description="Com uma conta você cadastra rotas de coleta e os horários em que elas passam."
      footer={
        <>
          Já tem conta?{' '}
          <Link to="/entrar" search={{ redirect }} className="font-medium text-primary underline-offset-4 hover:underline">
            Entrar
          </Link>
        </>
      }
    >
      <RegisterForm
        onSuccess={(email) =>
          void navigate({ to: '/entrar', search: { redirect }, state: { registeredEmail: email } })
        }
      />
    </FormPanel>
  )
}
