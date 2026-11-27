# RotaVerde (front)

SPA em React + TypeScript (Vite) para a Green Route API. Plano completo: [Plano do Frontend](https://claude.ai/artifact/6jH2G5dz3sChym5oHnTxcK).

## Rodando

```bash
docker compose up -d        # na raiz: banco + API em :9000
cd web
npm install
npm run dev                 # http://localhost:5173
```

O front chama sempre `/api/...`. Em desenvolvimento o proxy do Vite repassa para `API_PROXY_TARGET` (padrão `http://localhost:9000`) removendo o prefixo, já que a API não tem prefixo de rotas. Mesmo domínio = cookie HttpOnly `access_token` sem CORS.

| Script | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento com proxy `/api` |
| `npm run build` | checagem de tipos + build de produção em `dist/` |
| `npm run typecheck` | só a checagem de tipos |
| `npm run lint` | oxlint |
| `npm run api:generate` | regera `src/api/generated/` a partir de `../docs/swagger.json` |

## Estrutura

```text
src/
  api/
    config.ts        # API_BASE_PATH ('/api'), compartilhado com o vite.config
    http-client.ts   # único fetch do app: base path, credentials, ApiError, onUnauthorized
    generated/       # orval (NÃO editar): funções e tipos de cada endpoint
    index.ts         # fachada: importe sempre de '@/api'
  assets/brand/      # logo (também é o favicon)
  components/
    brand/           # Logo, Wordmark
    layout/          # AppShell
    map/             # BaseMap, RouteLine, MapPin, FitBounds: mapa sem regra de negócio
    ui/              # componentes shadcn/ui (npx shadcn@latest add <nome>)
  features/
    nearest/         # busca pública da rota mais próxima (index.ts = API pública)
  hooks/             # useGeolocation, useColorScheme
  lib/               # geo (conversões lat/lng), weekdays, query-client, query-keys, brand-colors
  pages/             # telas: só compõem features
  styles/brand.css   # paleta da marca (fonte única das cores)
  index.css          # tokens semânticos do shadcn → paleta da marca
```

## Regras

- **Contratos vêm do Swagger.** Mudou um handler? `swag init -g cmd/api/main.go` na raiz e depois `npm run api:generate`. Não escreva tipos de request/response à mão.
- **Telas não chamam `fetch`.** Use as funções de `@/api`. Erros chegam como `ApiError` (`status` + mensagem da API).
- **401 global:** `onUnauthorized(() => ...)` permite reagir (ir para `/entrar`) sem acoplar o cliente HTTP ao roteador.
- **Cores só por token.** Use `bg-primary`, `text-muted-foreground`, `bg-forest`, `bg-material-glass` etc. Hex só em `styles/brand.css`.
- **Envelope das respostas.** A API responde `{ "nearest": {...} }`, `{ "route": {...} }` etc., mas o Swagger declara o objeto puro. O `http-client` desembrulha envelopes de uma chave; as features usam os tipos gerados direto.
- **Coordenadas.** A API usa `{ latitude, longitude }` e o MapLibre `[lng, lat]`. Converta só com `lib/geo.ts` (`toLngLat`, `toLngLatList`, `isLatLng`).
- **Features não se importam entre si.** Página → `@/features/<nome>`; o que é comum (mapa, geo, hooks) fica em `components/`, `lib/` e `hooks/`. Chaves de cache ficam em `lib/query-keys.ts` para uma feature invalidar a outra sem conhecê-la.
- **Mapa sob demanda.** O MapLibre (~300 kB gzip) só é baixado quando o mapa aparece (`lazy`), por isso o aviso de chunk grande no build é esperado e se refere a esse chunk.
- Tema escuro segue `prefers-color-scheme` (inclusive o estilo do mapa).
- `openapi-typescript` não foi usado porque exige TypeScript 5 como peer; o orval não tem essa dependência e converte o Swagger 2.0 sozinho.
