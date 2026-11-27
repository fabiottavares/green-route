import { Outlet } from '@tanstack/react-router'
import { AppShell } from '@/components/layout/AppShell'
import { SessionMenu } from '@/features/auth'

/** Moldura de todas as telas: cabeçalho com as ações de sessão. */
export function RootLayout() {
  return (
    <AppShell actions={<SessionMenu />}>
      <Outlet />
    </AppShell>
  )
}
