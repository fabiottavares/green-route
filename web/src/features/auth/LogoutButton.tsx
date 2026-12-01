import { Loader2, LogOut } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { useLogout } from './session'

export function LogoutButton(props: Omit<ComponentProps<typeof Button>, 'onClick' | 'disabled' | 'children'>) {
  const logout = useLogout()
  return (
    <Button {...props} onClick={() => logout.mutate()} disabled={logout.isPending}>
      {logout.isPending ? (
        <Loader2 data-icon="inline-start" className="animate-spin" />
      ) : (
        <LogOut data-icon="inline-start" />
      )}
      Sair
    </Button>
  )
}
