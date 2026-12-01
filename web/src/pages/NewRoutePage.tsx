import { Link, useNavigate } from '@tanstack/react-router'
import { FormPanel } from '@/components/layout/FormPanel'
import { NewRouteForm } from '@/features/routes'

/** Tela `/rotas/nova` (exige login, carregada sob demanda). Depois de salvar, volta para `/rotas` com aviso. */
export function NewRoutePage() {
  const navigate = useNavigate()

  return (
    <FormPanel
      title="Nova rota"
      description="Dê um nome à rota, desenhe o trajeto no mapa e informe os dias e horários da coleta."
      className="max-w-3xl"
      footer={
        <Link to="/rotas" className="font-medium text-primary underline-offset-4 hover:underline">
          Voltar para minhas rotas
        </Link>
      }
    >
      <NewRouteForm onSuccess={(routeName) => void navigate({ to: '/rotas', state: { createdRouteName: routeName } })} />
    </FormPanel>
  )
}
