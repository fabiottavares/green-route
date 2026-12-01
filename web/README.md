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
    feedback/        # StatusMessage (aviso de info, sucesso ou erro)
    form/            # TextField, SelectField (react-hook-form + Field do shadcn), SubmitButton
    layout/          # AppShell (cabeçalho com slot `actions`), FormPanel (cartão de formulário)
    map/             # BaseMap, RouteLine, MapPin, FitBounds, LineDrawControl (terra-draw): mapa sem regra de negócio
                     # MapPlaceholder fica fora do index.ts: é usado por telas que não podem puxar o MapLibre
    schedule/        # ScheduleList (dias e horários de uma rota)
    ui/              # componentes shadcn/ui (npx shadcn@latest add <nome>)
  features/
    auth/            # sessão (GET /account), entrar, cadastro, sair, minha conta
    nearest/         # busca pública da rota mais próxima
    routes/          # minhas rotas (GET /route/find-all) e nova rota (POST /route/create)
  hooks/             # useGeolocation, useColorScheme
  lib/               # geo, weekdays, format-date, query-client, query-keys, api-error-message, brand-colors
  pages/             # telas: só compõem features (inclui RootLayout, 404 e erro)
  router.tsx         # árvore de telas (TanStack Router), guardas de acesso e reação ao 401
  styles/brand.css   # paleta da marca (fonte única das cores)
  index.css          # tokens semânticos do shadcn → paleta da marca
```

Cada feature expõe só o que as páginas e o roteador usam no seu `index.ts`.

## Telas e acesso

| Tela | Caminho | Acesso |
| --- | --- | --- |
| Apresentação do projeto (sem links para o app) | `/` | pública |
| Busca da rota mais próxima | `/buscar` | pública |
| Entrar | `/entrar` | só deslogado (logado vai para `?redirect=` ou `/buscar`) |
| Criar conta | `/cadastro` | só deslogado |
| Minha conta | `/conta` | exige login |
| Minhas rotas | `/rotas` | exige login |
| Nova rota | `/rotas/nova` | exige login (carregada sob demanda) |

As telas protegidas ficam sob a rota sem caminho `_authenticated` em `router.tsx`. Para proteger uma tela nova, use `getParentRoute: () => authenticatedRoute`; as de entrar/cadastro ficam sob `_guest`.

## Sessão

- **`GET /account` é a única fonte de "está logado".** A query `sessionQueryOptions` (em `features/auth`) devolve a conta ou `null`. O 401 e o 404 viram `null`, não erro. O cookie é HttpOnly, então não há outro jeito de saber.
- **Entrar** (`POST /login`, 204 + cookie) e **sair** (`POST /logout`) invalidam essa query. Sair navega para `/` antes de invalidar.
- **Cadastro** não abre sessão (a API não devolve cookie): leva a `/entrar` com o e-mail preenchido (via history state, fora da URL).
- **Guardas** (`beforeLoad`) usam `queryClient.fetchQuery(sessionQueryOptions)`, que relê a sessão se ela foi invalidada.
- **401 global.** `App` assina `onUnauthorized(redirectToLoginIfProtected)`. Só age se a tela atual é protegida: grava a sessão como `null` e manda a `/entrar?redirect=<origem>`. Numa tela pública o 401 só quer dizer "deslogado" e não redireciona.
- `?redirect=` só aceita caminhos internos (`/conta`), nunca `//outro-site`.
- **Dados da conta no cache.** Sair, entrar e a sessão expirada numa tela protegida chamam `removeAccountData` (`lib/query-keys.ts`), que tira do cache as chaves de `accountScopedKeys` (hoje `routeKeys.mine()`). Assim outra pessoa no mesmo navegador não vê as rotas de quem saiu, e `features/auth` não importa `features/routes`. Chave nova com dado da conta entra nessa lista.

## Rotas

- **Minhas rotas** (`/rotas`): `GET /route/find-all` devolve só as rotas da conta do cookie, mais novas primeiro. Cada rota mostra nome, horários e data de criação; as linhas ficam num mapa. Sem rotas, a tela chama para `/rotas/nova`. Editar e excluir não existem porque a API não tem esses endpoints.
- **Nova rota** (`/rotas/nova`): nome, traçado desenhado no mapa e horários por dia (`useFieldArray`). Salvar invalida `routeKeys.all` (lista e busca pública), relê a lista se ela estiver em cache e leva a `/rotas` com aviso de sucesso (nome da rota via history state).
- **Desenho.** `LineDrawControl` (terra-draw no modo `linestring`) desenha uma linha só: cada clique ou toque acrescenta um ponto, com botões de desfazer e limpar sobre o mapa. A linha nunca é "concluída" no terra-draw (`pointerDistance: 0`, sem teclas); quem encerra é o envio do formulário, o que funciona igual no mouse e no toque. O ponto provisório que segue o cursor fica fora dos pontos devolvidos.
- **Horários são opcionais**, mas `schedules` vai sempre no corpo: ausente ou `null`, o `ErrorInDecodeBody(validate=true)` responde 400; `[]` passa (conferido contra a API).
- **Dia da semana** só aceita os códigos do seed (`WEEKDAY_CODES`/`WEEKDAY_OPTIONS` em `lib/weekdays.ts`). Código fora da lista quebra a FK e a API responde 500.
- O backend não confere fim depois do início nem dia repetido (aceita `10:00–08:00` e duas segundas iguais), então o front também não. Se essas regras forem desejadas, entram primeiro no `RouteService`.

## Regras

- **Contratos vêm do Swagger.** Mudou um handler? `swag init -g cmd/api/main.go` na raiz e depois `npm run api:generate`. Não escreva tipos de request/response à mão.
- **Telas não chamam `fetch`.** Use as funções de `@/api`. Erros chegam como `ApiError` (`status` + mensagem da API).
- **Erros da API em português.** Cada feature traduz o status com `apiErrorMessage(error, { 401: '...' }, fallback)` (`lib/api-error-message.ts`). O texto em inglês da API não aparece na tela.
- **Formulários.** Use react-hook-form + zod com `TextField`/`SubmitButton`. O schema repete as regras do service do backend, nada além, e é amarrado ao request gerado com `satisfies z.ZodType<Required<DtoXxx>>`. Um 4xx que pertence a um campo (ex.: 409 do e-mail) vai para o campo com `setError`.
- **Cores só por token.** Use `bg-primary`, `text-muted-foreground`, `bg-forest`, `bg-material-glass` etc. Hex só em `styles/brand.css`.
- **Envelope das respostas.** A API responde `{ "nearest": {...} }`, `{ "route": {...} }` etc., mas o Swagger declara o objeto puro. O `http-client` desembrulha envelopes de uma chave; as features usam os tipos gerados direto.
- **Coordenadas.** A API usa `{ latitude, longitude }` e o MapLibre/terra-draw `[lng, lat]`. Converta só com `lib/geo.ts` (`toLngLat`, `toLngLatList`, `isLatLng` e, no sentido inverso, `fromLngLat`, `fromLngLatList`).
- **Features não se importam entre si.** Páginas e `router.tsx` → `@/features/<nome>`; o que é comum (mapa, formulário, avisos, geo, hooks) fica em `components/`, `lib/` e `hooks/`. Chaves de cache ficam em `lib/query-keys.ts` (`routeKeys`, `accountKeys`) para uma feature invalidar a outra sem conhecê-la. O `AppShell` recebe as ações de sessão por prop (`actions`), sem importar a feature.
- **Mapa sob demanda.** O MapLibre (~300 kB gzip) só é baixado quando o mapa aparece (`lazy`), por isso o aviso de chunk grande no build é esperado e se refere a esse chunk. O terra-draw (~26 kB gzip) vai junto só com o mapa de desenho (`RouteDrawMap`).
- **Worker do MapLibre.** O MapLibre 6 monta a URL do worker em tempo de execução, que o Vite não enxerga. O `BaseMap` importa `maplibre-gl-worker.mjs?url` e passa em `workerUrl`; sem isso o mapa fica sem tiles nem linhas (no dev e no build).
- **Formulários sob demanda.** `/entrar`, `/cadastro` e `/rotas/nova` usam `lazyRouteComponent`, então zod e react-hook-form (~40 kB gzip) não pesam na busca pública. Isso depende de `"sideEffects": ["**/*.css"]` no `package.json`: sem ele, o `index.ts` das features puxaria os formulários para o chunk principal. Não coloque código com efeito colateral no topo de módulos `.ts`/`.tsx`.
- Tema escuro segue `prefers-color-scheme` (inclusive o estilo do mapa).
- `openapi-typescript` não foi usado porque exige TypeScript 5 como peer; o orval não tem essa dependência e converte o Swagger 2.0 sozinho.
