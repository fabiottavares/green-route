<!-- markdownlint-disable MD033 -->
<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.png">
    <img src=".github/assets/logo.png" alt="Rota Verde" width="420">
  </picture>
</h1>

<p align="center"><strong>Saber por onde a reciclagem passa.</strong></p>

## A história

Muita gente quer separar o lixo, mas não sabe para onde levar. As cooperativas e empresas de reciclagem têm rotas de coleta e pontos de entrega, só que essa informação quase nunca chega a quem mora no caminho. Sem saber quando e onde entregar, o reciclável acaba no lixo comum, e quem perde primeiro são os catadores, que vivem do material que chega até eles.

O Rota Verde nasceu para fomentar a economia verde aproximando esses dois lados:

- **Cooperativas e empresas de reciclagem** cadastram suas rotas no mapa, com os dias e horários em que cada uma passa.
- **Qualquer pessoa** abre o mapa, sem precisar de conta, e descobre a rota mais próxima de onde está e quando ela passa.

Quando mais gente conhece as rotas, mais gente se anima a separar o lixo e entregar nos pontos. Com o tempo isso vira hábito e consciência ambiental. Cada entrega a mais é material que volta para a cadeia produtiva, e é renda a mais para os catadores e catadoras de recicláveis.

## O que dá para fazer

- Encontrar a rota de coleta mais próxima de um ponto no mapa (público).
- Criar uma conta para a cooperativa ou empresa.
- Desenhar uma rota no mapa e informar os dias e horários de passagem.
- Ver as rotas cadastradas pela própria conta.

![Busca da rota mais próxima: o mapa mostra a rota de coleta, a localização da pessoa e o ponto da rota mais perto dela, ao lado da distância e dos horários da coleta](.github/assets/rota-mais-proxima.png)

## Como rodar

Você precisa de [Docker](https://www.docker.com/) e de [Node.js](https://nodejs.org/) (para o front).

### 1. Banco e API

Na raiz do projeto:

```bash
docker compose up -d
```

Isso sobe o PostgreSQL com PostGIS e a API. As migrations rodam sozinhas.

- API: <http://localhost:9000>
- Documentação da API (Swagger): <http://localhost:9000/swagger/index.html>

### 2. Front

```bash
cd web
npm install
npm run dev
```

Acesse <http://localhost:5173>.

O front repassa as chamadas `/api` para `http://localhost:9000`. Para apontar para outra API, copie `web/.env.example` para `web/.env` e ajuste `API_PROXY_TARGET`.

### Rodando a API sem Docker

Requer Go 1.27+ e um PostgreSQL com PostGIS (pode ser só o banco do compose: `docker compose up -d db`, que fica na porta `5433`).

A API não lê o arquivo `.env` sozinha, então carregue as variáveis antes de subir:

```bash
cp .env.example .env   # com o banco do compose: DB_PORT=5433 e DB_NAME=green_route
set -a; source .env; set +a
go run ./cmd/api
```

## Saiba mais

- [ARCHITECTURE.md](ARCHITECTURE.md): stack, estrutura do código, configuração, endpoints e banco de dados.
- [web/README.md](web/README.md): detalhes do front-end.
