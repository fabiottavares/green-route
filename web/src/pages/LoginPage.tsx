import { getRouteApi, Link, useLocation, useRouter } from '@tanstack/react-router'
import { StatusMessage } from '@/components/feedback/StatusMessage'
import { FormPanel } from '@/components/layout/FormPanel'
import { LoginForm } from '@/features/auth'

const route = getRouteApi('/_guest/entrar')

/** Tela `/entrar` (pública). Depois de entrar, volta para `?redirect=` ou para `/buscar`. */
export function LoginPage() {
  const { redirect } = route.useSearch()
  const registeredEmail = useLocation({ select: (location) => location.state.registeredEmail })
  const router = useRouter()

  return (
    <FormPanel
      title="Entrar"
      description="Acesse sua conta para cadastrar e acompanhar rotas de coleta."
      footer={
        <>
          Ainda não tem conta?{' '}
          <Link to="/cadastro" search={{ redirect }} className="font-medium text-primary underline-offset-4 hover:underline">
            Criar conta
          </Link>
        </>
      }
    >
      {registeredEmail && (
        <StatusMessage tone="success">Conta criada! Entre com seu e-mail e senha.</StatusMessage>
      )}
      <LoginForm
        defaultEmail={registeredEmail}
        onSuccess={() => void router.navigate({ href: redirect ?? '/buscar', replace: true })}
      />
    </FormPanel>
  )
}
