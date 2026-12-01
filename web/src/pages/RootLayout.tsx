import { Outlet, useLocation } from '@tanstack/react-router'
import { AppShell } from '@/components/layout/AppShell'
import { SessionMenu } from '@/features/auth'

/**
 * Moldura de todas as telas do app: cabeçalho com as ações de sessão.
 * A página de apresentação (`/`) fica fora dela: tem cabeçalho próprio e não leva ao app.
 */
export function RootLayout() {
  const isLanding = useLocation({ select: (location) => location.pathname === '/' })
  if (isLanding) return <Outlet />

  return (
    <AppShell actions={<SessionMenu />}>
      <Outlet />
    </AppShell>
  )
}
