import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <section className="flex flex-col items-start gap-4">
      <h1 className="text-3xl">Página não encontrada</h1>
      <p className="text-muted-foreground">O endereço não existe ou mudou de lugar.</p>
      <Button asChild>
        <Link to="/buscar">Voltar ao início</Link>
      </Button>
    </section>
  )
}
