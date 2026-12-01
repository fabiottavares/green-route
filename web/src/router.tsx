import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  redirect,
  type ParsedLocation,
} from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { sessionQueryOptions } from '@/features/auth'
import { queryClient } from '@/lib/query-client'
import { accountKeys, removeAccountData } from '@/lib/query-keys'
import { AccountPage } from '@/pages/AccountPage'
import { ErrorPage } from '@/pages/ErrorPage'
import { HomePage } from '@/pages/HomePage'
import { LandingPage } from '@/pages/LandingPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RootLayout } from '@/pages/RootLayout'
import { RoutesPage } from '@/pages/RoutesPage'

/*
 * Árvore de telas. Duas rotas sem caminho (`id`) separam o acesso:
 * - `_guest`: /entrar e /cadastro. Quem já está logado é mandado adiante.
 * - `_authenticated`: telas que exigem login. Quem está deslogado vai para /entrar?redirect=<origem>.
 * As duas consultam a mesma query de `GET /account` (`sessionQueryOptions`).
 * Telas com formulário são carregadas sob demanda: zod e react-hook-form não pesam na busca pública.
 * Em /rotas/nova o mapa (MapLibre + terra-draw) é carregado à parte, só quando aparece.
 */

interface RouterContext {
  queryClient: QueryClient
}

/** Aceita só caminhos internos (`/conta`), nunca `//outro-site` ou URLs absolutas. */
function internalPath(value: unknown): string | undefined {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')
    ? value
    : undefined
}

export interface AuthSearch {
  /** Tela para onde voltar depois de entrar. */
  redirect?: string
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
})

/** Página pública de apresentação do projeto. Não tem links para o app. */
const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
})

/** Início do app: busca da rota mais próxima. */
const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: 'buscar',
  component: HomePage,
})

const guestRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: '_guest',
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({ redirect: internalPath(search.redirect) }),
  beforeLoad: async ({ context, search }) => {
    // Se a API estiver fora do ar, a tela de entrar ainda abre (e mostra o erro no envio).
    const account = await context.queryClient.fetchQuery(sessionQueryOptions).catch(() => null)
    if (account) throw redirect({ href: search.redirect ?? '/buscar', replace: true })
  },
})

const loginRoute = createRoute({
  getParentRoute: () => guestRoute,
  path: 'entrar',
  component: lazyRouteComponent(() => import('@/pages/LoginPage'), 'LoginPage'),
})

const registerRoute = createRoute({
  getParentRoute: () => guestRoute,
  path: 'cadastro',
  component: lazyRouteComponent(() => import('@/pages/RegisterPage'), 'RegisterPage'),
})

function loginRedirect(location: ParsedLocation) {
  return redirect({ to: '/entrar', search: { redirect: location.href }, replace: true })
}

const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: '_authenticated',
  beforeLoad: async ({ context, location }) => {
    const account = await context.queryClient.fetchQuery(sessionQueryOptions)
    if (!account) throw loginRedirect(location)
  },
})

const accountRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: 'conta',
  component: AccountPage,
})

const routesRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: 'rotas',
  component: RoutesPage,
})

const newRouteRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: 'rotas/nova',
  component: lazyRouteComponent(() => import('@/pages/NewRoutePage'), 'NewRoutePage'),
})

const routeTree = rootRoute.addChildren([
  landingRoute,
  homeRoute,
  guestRoute.addChildren([loginRoute, registerRoute]),
  authenticatedRoute.addChildren([accountRoute, routesRoute, newRouteRoute]),
])

export const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultNotFoundComponent: NotFoundPage,
  defaultErrorComponent: ErrorPage,
  scrollRestoration: true,
})

/**
 * Ouvinte do 401 global (`onUnauthorized` de `@/api`). Só age numa tela protegida: a sessão
 * expirou ou o cookie sumiu, então leva a pessoa a /entrar e guarda a tela de origem.
 * Numa tela pública o 401 (ex.: `GET /account` de quem nunca entrou) só quer dizer "deslogado".
 */
export function redirectToLoginIfProtected() {
  const { matches, location } = router.state
  if (!matches.some((match) => match.routeId === authenticatedRoute.id)) return

  // Grava "deslogado" já: senão /entrar ainda veria a sessão antiga em cache e devolveria
  // a pessoa para a tela protegida, que daria 401 de novo. Os dados da conta saem do cache.
  queryClient.setQueryData(accountKeys.session(), null)
  removeAccountData(queryClient)
  void router.navigate({ to: '/entrar', search: { redirect: location.href }, replace: true })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
  interface HistoryState {
    /** E-mail recém-cadastrado, para preencher /entrar sem expô-lo na URL. */
    registeredEmail?: string
    /** Nome da rota recém-criada, para o aviso de sucesso em /rotas. */
    createdRouteName?: string
  }
}
