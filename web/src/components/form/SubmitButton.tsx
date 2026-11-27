import { Loader2 } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'

/** Botão de envio que fica desabilitado e com spinner enquanto `pending`. */
export function SubmitButton({
  pending,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, 'type'> & { pending: boolean }) {
  return (
    <Button type="submit" size="lg" disabled={pending} {...props}>
      {pending && <Loader2 data-icon="inline-start" className="animate-spin" />}
      {children}
    </Button>
  )
}
