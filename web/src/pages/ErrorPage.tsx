import { useRouter } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

/** Erro inesperado ao abrir uma tela (ex.: API fora do ar ao conferir a sessão). */
export function ErrorPage() {
  const router = useRouter()
  return (
    <section className="flex flex-col items-start gap-4">
      <h1 className="text-3xl">Algo deu errado</h1>
      <p className="text-muted-foreground">Não foi possível abrir esta tela agora. Tente de novo em instantes.</p>
      <Button onClick={() => void router.invalidate()}>Tentar de novo</Button>
    </section>
  )
}
