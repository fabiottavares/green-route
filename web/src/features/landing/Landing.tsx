import {
  Battery,
  Building2,
  CalendarClock,
  Cpu,
  Droplets,
  Factory,
  Footprints,
  Gamepad2,
  GraduationCap,
  HandCoins,
  Leaf,
  MapPin,
  Newspaper,
  Package,
  Recycle,
  Search,
  Sprout,
  Trophy,
  Truck,
  Users,
  Wine,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Logo } from '@/components/brand/Logo'
import nearestRouteShot from '@/assets/landing/rota-mais-proxima.png'
import { cn } from '@/lib/utils'
import { CollectionStats } from './CollectionStats'
import { BRAZIL, formatShare, IBGE_SOURCE, MINAS_GERAIS } from './ibge-data'
import { ProductShot, RouteDrawingIllustration } from './ProductShot'

/** GIF gravado da tela /rotas/nova. Enquanto não existir, a página mostra uma animação no lugar. */
const CREATE_ROUTE_GIF = '/landing/criando-rota.gif'

/**
 * Página de apresentação do projeto (`/`): o que o RotaVerde faz, para quem, o problema,
 * a solução implementada, o impacto ambiental e os próximos passos.
 * Não leva para o app: é a página pública do projeto.
 */
export function Landing() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b bg-card/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4">
          <span className="text-lg">
            <Logo />
          </span>
          <span className="hidden items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground sm:inline-flex">
            <Leaf className="size-3.5" aria-hidden />
            Meio ambiente &amp; economia verde
          </span>
        </div>
      </header>

      <main className="flex-1">
        <Hero />
        <Audience />
        <Problem />
        <Solution />
        <GreenEconomy />
        <NextSteps />
      </main>

      <footer className="border-t bg-card/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <p className="max-w-xl">
            Dados de coleta seletiva:{' '}
            <a href={IBGE_SOURCE.surveyUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">
              {IBGE_SOURCE.label}
            </a>
            . Mapas: OpenFreeMap, OpenMapTiles e OpenStreetMap.
          </p>
        </div>
      </footer>
    </div>
  )
}

function Section({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('py-16 sm:py-24', className)}>
      <div className="mx-auto w-full max-w-6xl px-4">{children}</div>
    </section>
  )
}

function SectionHeading({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-10 flex max-w-3xl flex-col gap-3">
      <p className="text-sm font-bold tracking-widest text-leaf uppercase">{eyebrow}</p>
      <h2 id={`${id}-title`} className="text-3xl text-balance sm:text-4xl">
        {title}
      </h2>
      {children && <p className="text-lg text-pretty text-muted-foreground">{children}</p>}
    </div>
  )
}

function IconBadge({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span className={cn('inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary', className)}>
      <Icon className="size-5" aria-hidden />
    </span>
  )
}

function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(60%_60%_at_20%_0%,color-mix(in_oklch,var(--color-leaf)_22%,transparent),transparent)]"
      />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground sm:hidden">
            <Leaf className="size-3.5" aria-hidden />
            Meio ambiente &amp; economia verde
          </span>
          <h1 id="hero-title" className="text-4xl text-balance sm:text-5xl lg:text-6xl">
            Saber por onde a <span className="text-brand-accent">reciclagem</span> passa.
          </h1>
          <p className="text-lg text-pretty text-muted-foreground sm:text-xl">
            O RotaVerde coloca no mapa as rotas de coleta seletiva das cooperativas e empresas de reciclagem. Qualquer
            pessoa descobre, sem criar conta, qual rota passa mais perto de casa e em que dias e horários.
          </p>
          <dl className="grid grid-cols-2 gap-4 border-t pt-6 sm:max-w-md">
            <div>
              <dt className="text-sm text-muted-foreground">Cidades mineiras com coleta seletiva</dt>
              <dd className="font-heading text-3xl font-extrabold">{formatShare(MINAS_GERAIS.share)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Média do Brasil</dt>
              <dd className="font-heading text-3xl font-extrabold">{formatShare(BRAZIL.share)}</dd>
            </div>
          </dl>
        </div>
        <ProductShot
          src={nearestRouteShot}
          alt="Tela do RotaVerde em Lavras (MG): o mapa mostra a localização da pessoa, a rota de coleta seletiva mais próxima e o ponto da rota a 172 metros, com os horários de segunda, quarta e sexta"
          address="rotaverde · rota mais próxima"
          loading="eager"
        />
      </div>
    </section>
  )
}

const AUDIENCE = [
  {
    icon: Users,
    title: 'Quem quer reciclar',
    text: 'Moradores que separam o lixo e não sabem quando o caminhão passa ou onde entregar. Abrem o mapa e já veem a rota mais próxima.',
  },
  {
    icon: Building2,
    title: 'Cooperativas e empresas de reciclagem',
    text: 'Desenham suas rotas no mapa, informam dias e horários e passam a ser encontradas por quem mora no caminho.',
  },
  {
    icon: HandCoins,
    title: 'Catadores e catadoras',
    text: 'Mais gente entregando material separado significa mais volume de reciclável e mais renda para quem vive dele.',
  },
] as const

function Audience() {
  return (
    <Section id="para-quem" className="border-y bg-card/60">
      <SectionHeading id="para-quem" eyebrow="Para quem" title="Aproxima quem gera o reciclável de quem coleta">
        A informação das rotas já existe, mas fica com as cooperativas. O RotaVerde leva essa informação a quem mora no
        caminho.
      </SectionHeading>
      <ul className="grid gap-4 md:grid-cols-3">
        {AUDIENCE.map(({ icon, title, text }) => (
          <li key={title} className="flex flex-col gap-4 rounded-2xl border bg-card p-6">
            <IconBadge icon={icon} />
            <h3 className="text-xl">{title}</h3>
            <p className="text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}

const PAINS = [
  {
    icon: CalendarClock,
    title: 'Ninguém sabe quando a coleta passa',
    text: 'Rotas e horários ficam em planilhas, grupos de mensagem ou na cabeça de quem dirige o caminhão.',
  },
  {
    icon: Package,
    title: 'O reciclável vai para o lixo comum',
    text: 'Sem saber onde entregar, a pessoa desiste de separar. O material acaba em aterros e lixões.',
  },
  {
    icon: HandCoins,
    title: 'Cooperativas perdem material e renda',
    text: 'Menos material separado chegando é menos trabalho e menos dinheiro para catadores e catadoras.',
  },
] as const

function Problem() {
  return (
    <Section id="problema">
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div>
          <SectionHeading id="problema" eyebrow="O problema" title="Minas Gerais tem a menor cobertura de coleta seletiva do Sudeste">
            Segundo o IBGE, só {MINAS_GERAIS.withCollection} dos {MINAS_GERAIS.municipalities} municípios mineiros têm
            coleta seletiva. E mesmo onde ela existe, quem mora perto muitas vezes não sabe.
          </SectionHeading>
          <ul className="flex flex-col gap-5">
            {PAINS.map(({ icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <IconBadge icon={icon} className="bg-sun/20 text-charcoal dark:text-sun" />
                <div>
                  <h3 className="text-lg">{title}</h3>
                  <p className="text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <CollectionStats />
      </div>
    </Section>
  )
}

function Solution() {
  return (
    <Section id="solucao" className="border-y bg-card/60">
      <SectionHeading id="solucao" eyebrow="A solução que implementamos" title="Um mapa público das rotas de coleta seletiva">
        Duas pontas, uma mesma informação: a cooperativa cadastra a rota uma vez e ela passa a aparecer para toda a
        vizinhança.
      </SectionHeading>

      <div className="flex flex-col gap-16">
        <SolutionStep
          step="1"
          icon={Truck}
          title="A cooperativa desenha a rota no mapa"
          points={[
            'Cria a conta da cooperativa ou empresa de reciclagem.',
            'Desenha o trajeto rua por rua, direto no mapa.',
            'Informa os dias da semana e os horários em que a coleta passa.',
          ]}
          media={
            <ProductShot
              src={CREATE_ROUTE_GIF}
              alt="Demonstração: uma cooperativa desenha uma rota de coleta no mapa e cadastra os dias e horários"
              address="rotaverde · nova rota"
              fallback={<RouteDrawingIllustration />}
            />
          }
        />
        <SolutionStep
          step="2"
          icon={MapPin}
          title="A pessoa encontra a rota mais próxima"
          points={[
            'Abre o mapa sem criar conta e compartilha a localização.',
            'Vê a rota mais próxima e o ponto exato da rota mais perto de casa.',
            'Confere a distância a pé e os horários da coleta.',
          ]}
          media={
            <ProductShot
              src={nearestRouteShot}
              alt="Busca da rota mais próxima: rota Coleta seletiva Centro a 172 metros, com coleta na segunda, quarta e sexta"
              address="rotaverde · rota mais próxima"
            />
          }
          reverse
        />
      </div>
    </Section>
  )
}

function SolutionStep({
  step,
  icon,
  title,
  points,
  media,
  reverse = false,
}: {
  step: string
  icon: LucideIcon
  title: string
  points: readonly string[]
  media: ReactNode
  reverse?: boolean
}) {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
      <div className={cn('flex flex-col gap-5', reverse && 'lg:order-2')}>
        <div className="flex items-center gap-3">
          <IconBadge icon={icon} />
          <span className="text-sm font-bold text-muted-foreground">Passo {step}</span>
        </div>
        <h3 className="text-2xl sm:text-3xl">{title}</h3>
        <ol className="flex flex-col gap-3">
          {points.map((point, index) => (
            <li key={point} className="flex gap-3">
              <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {index + 1}
              </span>
              <span className="text-muted-foreground">{point}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className={cn(reverse && 'lg:order-1')}>{media}</div>
    </div>
  )
}

const IMPACT = [
  {
    icon: Recycle,
    title: 'Menos resíduo em aterros e lixões',
    text: 'Cada entrega a mais é material que deixa de ser enterrado ou queimado, poluindo menos o solo, a água e o ar.',
  },
  {
    icon: Factory,
    title: 'Recursos naturais conservados',
    text: 'Plástico, metal, papel e vidro voltam para a indústria como matéria-prima, no lugar de extração nova.',
  },
  {
    icon: HandCoins,
    title: 'Mercado de reciclagem mais forte',
    text: 'Mais volume e regularidade para cooperativas e empresas: trabalho e renda na base da economia verde.',
  },
  {
    icon: Footprints,
    title: 'Hábito que vira consciência',
    text: 'Quando entregar é fácil, separar o lixo vira rotina. Rotina vira cultura ambiental na vizinhança.',
  },
] as const

function GreenEconomy() {
  return (
    <Section id="impacto">
      <SectionHeading id="impacto" eyebrow="Meio ambiente & economia verde" title="O impacto ambiental é a função principal, não um selo">
        O RotaVerde existe para aumentar a quantidade de material reciclável que chega às cooperativas. Tudo no produto
        serve a isso.
      </SectionHeading>
      <ul className="grid gap-4 sm:grid-cols-2">
        {IMPACT.map(({ icon, title, text }) => (
          <li key={title} className="flex gap-4 rounded-2xl border bg-card p-6">
            <IconBadge icon={icon} />
            <div className="flex flex-col gap-1.5">
              <h3 className="text-lg">{title}</h3>
              <p className="text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex items-start gap-4 rounded-2xl bg-primary p-6 text-primary-foreground sm:items-center">
        <Sprout className="size-8 shrink-0" aria-hidden />
        <p className="text-lg text-pretty">
          Mais pessoas sabendo onde a coleta passa → mais material separado → menos lixo enterrado e mais renda para quem
          recicla.
        </p>
      </div>
    </Section>
  )
}

const WASTE_TYPES: readonly { label: string; icon: LucideIcon; dot: string }[] = [
  { label: 'Pilhas e baterias', icon: Battery, dot: 'bg-material-non-recyclable' },
  { label: 'Eletrônicos', icon: Cpu, dot: 'bg-material-non-recyclable' },
  { label: 'Metal', icon: Package, dot: 'bg-material-metal' },
  { label: 'Plástico', icon: Recycle, dot: 'bg-material-plastic' },
  { label: 'Vidro', icon: Wine, dot: 'bg-material-glass' },
  { label: 'Papel', icon: Newspaper, dot: 'bg-material-paper' },
  { label: 'Óleo de cozinha', icon: Droplets, dot: 'bg-material-organic' },
]

function NextSteps() {
  return (
    <Section id="proximos-passos" className="border-t bg-card/60">
      <SectionHeading id="proximos-passos" eyebrow="Próximos passos" title="Para onde o RotaVerde vai">
        O mapa de rotas é a base. As próximas etapas ajudam a pessoa a saber o que entregar e formam a próxima geração
        de recicladores.
      </SectionHeading>

      <div className="grid gap-6 lg:grid-cols-2">
        <article className="flex flex-col gap-5 rounded-2xl border bg-card p-6 sm:p-8">
          <IconBadge icon={Search} />
          <h3 className="text-2xl">Busca por tipo de resíduo</h3>
          <p className="text-muted-foreground">
            Cooperativas e empresas informam quais materiais recolhem. A pessoa pesquisa o que quer descartar e o mapa
            mostra só quem coleta aquele tipo, inclusive os resíduos que não podem ir para o lixo comum.
          </p>
          <div aria-hidden className="flex flex-col gap-3 rounded-xl bg-muted/60 p-4">
            <div className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm text-muted-foreground">
              <Search className="size-4" />
              Onde descartar pilhas?
            </div>
            <div className="flex flex-wrap gap-2">
              {WASTE_TYPES.map(({ label, icon: Icon, dot }, index) => (
                <span
                  key={label}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium',
                    index === 0 ? 'border-primary bg-primary text-primary-foreground' : 'bg-background text-foreground',
                  )}
                >
                  <span className={cn('size-2 rounded-full', dot)} />
                  <Icon className="size-3.5" />
                  {label}
                </span>
              ))}
            </div>
          </div>
          <p className="sr-only">Tipos previstos: {WASTE_TYPES.map(({ label }) => label).join(', ')}.</p>
        </article>

        <article className="flex flex-col gap-5 rounded-2xl border bg-card p-6 sm:p-8">
          <IconBadge icon={GraduationCap} />
          <h3 className="text-2xl">Educação ambiental com gamificação</h3>
          <p className="text-muted-foreground">
            Uma área para crianças e adolescentes aprenderem a separar o lixo jogando, em casa ou na escola.
          </p>
          <ul className="flex flex-col gap-3">
            {[
              { icon: Gamepad2, text: 'Missões e quizzes: em qual lixeira vai cada resíduo?' },
              { icon: Trophy, text: 'Pontos, níveis e conquistas por aprender e por entregar recicláveis.' },
              { icon: Users, text: 'Desafios entre turmas e escolas, com acompanhamento dos professores.' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <Icon className="mt-0.5 size-5 shrink-0 text-leaf" aria-hidden />
                <span className="text-muted-foreground">{text}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </Section>
  )
}
