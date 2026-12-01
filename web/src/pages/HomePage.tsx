import { NearestRouteFinder } from '@/features/nearest'

/** Tela `/buscar` (pública): busca da rota de coleta mais próxima. */
export function HomePage() {
  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl">Onde passa a coleta perto de você?</h1>
        <p className="max-w-2xl text-muted-foreground">
          Use sua localização para encontrar a rota de coleta seletiva mais próxima, o ponto da rota mais perto de
          você e os horários em que ela passa.
        </p>
      </header>
      <NearestRouteFinder />
    </section>
  )
}
