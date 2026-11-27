import { defineConfig } from 'orval'

// Gera o cliente tipado a partir do Swagger do backend (fonte única dos contratos).
// Nunca edite `src/api/generated/` à mão: rode `npm run api:generate` após `swag init`.
export default defineConfig({
  greenRoute: {
    input: { target: '../docs/swagger.json' },
    output: {
      mode: 'tags-split',
      target: 'src/api/generated/endpoints',
      schemas: 'src/api/generated/model',
      client: 'fetch',
      clean: true,
      override: {
        mutator: { path: 'src/api/http-client.ts', name: 'httpClient' },
        fetch: { includeHttpResponseReturnType: false },
      },
    },
  },
})
