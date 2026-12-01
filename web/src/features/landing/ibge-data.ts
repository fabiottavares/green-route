/**
 * Coleta seletiva por município: IBGE, Pesquisa Nacional de Saneamento Básico (PNSB) 2024,
 * divulgada em novembro de 2026. Percentual de municípios com coleta seletiva.
 */
export const IBGE_SOURCE = {
  label: 'IBGE, Pesquisa Nacional de Saneamento Básico (PNSB) 2024',
  url: 'https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-de-noticias/noticias/48719-coleta-seletiva-avanca-e-atinge-48-1-dos-municipios-mas-lixoes-persistem-pelo-pais',
  surveyUrl: 'https://www.ibge.gov.br/estatisticas/multidominio/meio-ambiente/9073-pesquisa-nacional-de-saneamento-basico.html',
} as const

export const MINAS_GERAIS = {
  share: 36.8,
  withCollection: 314,
  municipalities: 853,
} as const

export const BRAZIL = {
  share: 48.1,
  withCollection: 2675,
} as const

export interface CollectionShare {
  place: string
  share: number
  /** Linha de destaque (Minas Gerais) ou de referência (Brasil). */
  kind: 'state' | 'highlight' | 'reference'
}

/** Ordenado do maior para o menor, como no comparativo do IBGE. */
export const COLLECTION_SHARES: readonly CollectionShare[] = [
  { place: 'Espírito Santo', share: 91, kind: 'state' },
  { place: 'São Paulo', share: 71.6, kind: 'state' },
  { place: 'Rio de Janeiro', share: 58.7, kind: 'state' },
  { place: 'Brasil', share: BRAZIL.share, kind: 'reference' },
  { place: 'Minas Gerais', share: MINAS_GERAIS.share, kind: 'highlight' },
]

const percent = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

export function formatShare(value: number): string {
  return `${percent.format(value)}%`
}
