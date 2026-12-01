# Green Route (RotaVerde)

Aplicação para cadastrar rotas no mapa, com os dias e horários em que cada uma passa, e para encontrar a rota mais próxima de um ponto qualquer.

- **API** em Go (`net/http` puro) com PostgreSQL + PostGIS.
- **Front** (`web/`): SPA em React + TypeScript (Vite) com mapa MapLibre.

## Funcionalidades

- Cadastro, login e logout. A sessão é um JWT num cookie HttpOnly `access_token`.
- Redefinição de senha por e-mail (SMTP).
- Cadastro de rota: nome, traçado (LineString) e horários por dia da semana.
- Listagem das rotas da conta logada.
- Busca pública da rota mais próxima de uma coordenada, que devolve a rota e o ponto dela mais perto da coordenada (consulta espacial no PostGIS).

## Stack

| Camada | Tecnologias |
| --- | --- |
| API | Go 1.27, pgx v5, golang-migrate, golang-jwt, bcrypt (`x/crypto`), swaggo (Swagger) |
| Banco | PostgreSQL 18 + PostGIS 3.6 |
| Front | React 19, TypeScript, Vite, TanStack Router/Query, react-hook-form + zod, Tailwind 4 + shadcn/ui, MapLibre + terra-draw, orval |

## Estrutura

```text
cmd/api/              # main: sobe o servidor e faz o shutdown gracioso
internal/
  server/             # monta dependências e registra as rotas HTTP
  handler/            # handlers HTTP (com anotações do Swagger)
  service/            # regras de negócio (conta, rota, e-mail)
  repository/         # acesso ao banco (pgx)
  domain/             # entidades
  dto/                # requests e responses
  middleware/         # autenticação, CORS e log
  auth/               # JWT e hash de senha
  database/           # conexão e migrations (embutidas no binário)
  env/                # leitura da configuração
docs/                 # Swagger gerado pelo swag (não editar à mão)
web/                  # front-end (ver web/README.md)
```

## Como rodar

### Tudo com Docker (banco + API)

```bash
docker compose up -d
```

- API: http://localhost:9000
- Swagger: http://localhost:9000/swagger/index.html
- Banco: `localhost:5433` (usuário `postgres`, senha `postgres`, base `green_route`)

As migrations rodam sozinhas quando a API sobe.

### Front

```bash
cd web
cp .env.example .env   # opcional: API_PROXY_TARGET, padrão http://localhost:9000
npm install
npm run dev            # http://localhost:5173
```

O front chama sempre `/api/...`, e em desenvolvimento o proxy do Vite repassa para a API sem o prefixo. Os scripts, a estrutura e as regras do front estão em [web/README.md](web/README.md).

### API fora do Docker

Requer Go 1.27+ e um PostgreSQL com PostGIS (pode ser só o serviço `db` do compose: `docker compose up -d db`).

A API **não lê o arquivo `.env`**: a configuração vem só das variáveis de ambiente. Uma forma de carregar o `.env` no bash:

```bash
cp .env.example .env   # ajuste DB_PORT=5433 e DB_NAME=green_route se usar o banco do compose
set -a; source .env; set +a
go run ./cmd/api
```

## Configuração

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `APP_PORT` | `9000` | Porta HTTP da API |
| `APP_HOST` | `http://localhost` | Origem usada na configuração de CORS |
| `JWT_SECRET` | `123456` | Segredo de assinatura do JWT. **Troque fora do ambiente local** |
| `JWT_DURATION` | `2h` | Validade do token (formato `time.ParseDuration`) |
| `DB_HOST` / `DB_PORT` | `localhost` / `5432` | Endereço do PostgreSQL |
| `DB_USER` / `DB_PASSWORD` | `postgres` / `-` | Credenciais do banco |
| `DB_NAME` | `postgres` | Nome da base |
| `DB_SSLMODE` | `disable` | `sslmode` do PostgreSQL |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `MAIL_FROM` | — | SMTP usado na redefinição de senha |

`APP_NAME`, `APP_CONTEXT_PATH` e `APP_VERSION` aparecem no `.env.example`, mas hoje não afetam as rotas: a API não tem prefixo de caminho.

O `docker-compose.yml` não define as variáveis `MAIL_*`, então a redefinição de senha só envia e-mail se elas forem adicionadas.

## Endpoints

A documentação completa (corpos, respostas e erros) fica no Swagger, em `/swagger/index.html`.

| Método | Caminho | Acesso | Descrição |
| --- | --- | --- | --- |
| `POST` | `/register` | público | Cadastra uma conta |
| `POST` | `/login` | público | Autentica e grava o cookie `access_token` |
| `POST` | `/logout` | público | Encerra a sessão |
| `GET` | `/account` | autenticado | Dados da conta logada |
| `POST` | `/request-reset-password` | público | Envia o e-mail de redefinição de senha |
| `POST` | `/reset-password` | público | Redefine a senha |
| `POST` | `/route/create` | autenticado | Cadastra uma rota com horários |
| `GET` | `/route/find-all` | autenticado | Lista as rotas da conta |
| `GET` | `/route/nearest?latitude=&longitude=` | público | Rota mais próxima de uma coordenada |

As coordenadas trafegam como `{ "latitude": ..., "longitude": ... }`. Os dias da semana aceitos são os códigos `MONDAY` a `SUNDAY` e os horários usam o formato `HH:MM`.

## Banco de dados

Todas as tabelas ficam no schema `green_route`:

- `account`: contas (senha com hash, chave de redefinição de senha).
- `route`: rotas da conta, com `geometry(LineString, 4326)` e índice GIST.
- `weekday`: dias da semana (seed na própria migration).
- `route_schedule`: horários de cada rota por dia (`start_at`/`end_at` em `HH:MM`).

As migrations ficam em [internal/database/migration/](internal/database/migration/), são embutidas no binário e aplicadas na inicialização.

## Swagger e cliente do front

O Swagger é a fonte única dos contratos. Depois de mudar um handler ou DTO:

```bash
swag init -g cmd/api/main.go   # na raiz: regera docs/
cd web && npm run api:generate # regera o cliente tipado em web/src/api/generated/
```
