import { LogoutButton } from './LogoutButton'
import { useSession } from './session'

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' })

function formatDate(value: string | undefined): string | null {
  const date = value ? new Date(value) : null
  return date && !Number.isNaN(date.getTime()) ? dateFormat.format(date) : null
}

/** Dados da conta logada (`GET /account`). A tela que usa este componente exige login. */
export function AccountDetails() {
  const { data: account } = useSession()
  if (!account) return null

  const createdAt = formatDate(account.createdAt)

  return (
    <article className="flex flex-col gap-6 rounded-3xl border bg-card p-6 sm:p-8">
      <dl className="grid gap-4 sm:grid-cols-[auto_1fr] sm:gap-x-8">
        <dt className="text-sm text-muted-foreground">Nome</dt>
        <dd className="font-medium">{account.name || '—'}</dd>
        <dt className="text-sm text-muted-foreground">E-mail</dt>
        <dd className="font-medium break-all">{account.email || '—'}</dd>
        {createdAt && (
          <>
            <dt className="text-sm text-muted-foreground">Conta criada em</dt>
            <dd className="font-medium">{createdAt}</dd>
          </>
        )}
      </dl>
      <LogoutButton variant="outline" size="lg" className="self-start" />
    </article>
  )
}
