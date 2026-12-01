import { ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import { COLLECTION_SHARES, formatShare, IBGE_SOURCE, MINAS_GERAIS } from './ibge-data'

const BAR_COLOR = {
  state: 'bg-route/70',
  reference: 'bg-stone/55 dark:bg-night-muted/60',
  highlight: 'bg-sun',
} as const

/**
 * Painel "Coleta seletiva" com os números do IBGE: destaque para Minas Gerais
 * e comparativo com os outros estados do Sudeste e a média do Brasil.
 */
export function CollectionStats() {
  return (
    <figure className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="bg-sun px-5 py-3 text-center">
        <p className="text-sm font-extrabold tracking-[0.2em] text-charcoal uppercase">Coleta seletiva</p>
      </div>

      <div className="grid gap-6 p-5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:p-6">
        <div className="flex flex-col justify-center gap-4 rounded-xl bg-muted/60 p-5 text-center">
          <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">Minas Gerais</p>
          <div>
            <p className="font-heading text-5xl font-extrabold text-foreground">{formatShare(MINAS_GERAIS.share)}</p>
            <p className="mt-1 text-sm text-muted-foreground">das cidades mineiras têm coleta seletiva</p>
          </div>
          <div>
            <p className="font-heading text-2xl font-extrabold text-foreground">
              {MINAS_GERAIS.withCollection} de {MINAS_GERAIS.municipalities}
            </p>
            <p className="text-sm text-muted-foreground">municípios (o menor índice do Sudeste)</p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
            Municípios com coleta seletiva
          </p>
          <table className="w-full border-separate border-spacing-y-2 text-sm">
            <caption className="sr-only">Percentual de municípios com coleta seletiva por estado do Sudeste e no Brasil</caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Local</th>
                <th scope="col">Municípios com coleta seletiva</th>
              </tr>
            </thead>
            <tbody>
              {COLLECTION_SHARES.map(({ place, share, kind }) => (
                <tr key={place} title={`${place}: ${formatShare(share)} dos municípios`} className="group">
                  <th
                    scope="row"
                    className={cn(
                      'w-32 pr-3 text-left font-medium whitespace-nowrap',
                      kind === 'highlight' ? 'font-extrabold text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {place}
                  </th>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="h-3 flex-1 rounded-r bg-muted/50">
                        <div
                          className={cn(
                            'h-full rounded-r transition-[filter] group-hover:brightness-110',
                            BAR_COLOR[kind],
                          )}
                          style={{ width: `${share}%` }}
                        />
                      </div>
                      <span
                        className={cn(
                          'w-12 text-right tabular-nums',
                          kind === 'highlight' ? 'font-extrabold text-foreground' : 'text-foreground',
                        )}
                      >
                        {formatShare(share)}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <figcaption className="border-t px-5 py-3 text-xs text-muted-foreground sm:px-6">
        Fonte:{' '}
        <a
          href={IBGE_SOURCE.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium text-route underline-offset-4 hover:underline dark:text-leaf"
        >
          {IBGE_SOURCE.label}
          <ExternalLink className="size-3" aria-hidden />
        </a>
      </figcaption>
    </figure>
  )
}
