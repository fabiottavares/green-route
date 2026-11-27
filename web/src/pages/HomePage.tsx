import { LocateFixed } from 'lucide-react'
import { Logo, Wordmark } from '@/components/brand/Logo'
import { Button } from '@/components/ui/button'

/** Tela `/`. O mapa com a rota mais próxima entra na fase 2. */
export function HomePage() {
  return (
    <section className="flex flex-col items-center gap-6 rounded-3xl border bg-card px-6 py-12 text-center">
      <Logo withWordmark={false} className="text-7xl" />
      <h1 className="text-4xl sm:text-5xl">
        <Wordmark />
      </h1>
      <p className="max-w-md text-muted-foreground">
        Encontre o ponto de coleta mais próximo e saiba onde descartar cada material reciclável.
      </p>
      <Button size="lg" disabled>
        <LocateFixed data-icon="inline-start" />
        Usar minha localização
      </Button>
      <p className="text-sm text-muted-foreground">O mapa chega na próxima fase.</p>
    </section>
  )
}
