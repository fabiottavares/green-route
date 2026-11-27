import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { API_BASE_PATH as API_PREFIX } from './src/api/config.ts'

// O front sempre chama a API em `/api` (mesmo domínio, cookie HttpOnly sem CORS).
// Em desenvolvimento este proxy repassa para a API Go; em produção o Caddy/nginx faz o mesmo papel.
// A API não tem prefixo de rotas, por isso o `/api` é removido antes de repassar.

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = env.API_PROXY_TARGET || 'http://localhost:9000'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      proxy: {
        [API_PREFIX]: {
          target: apiTarget,
          changeOrigin: true,
          rewrite: (path) => path.slice(API_PREFIX.length) || '/',
        },
      },
    },
  }
})
