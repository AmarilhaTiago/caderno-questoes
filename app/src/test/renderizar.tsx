import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { RotaProtegida } from '@/funcionalidades/auth/RotaProtegida'
import { SessaoProvider } from '@/funcionalidades/auth/SessaoProvider'
import { TelaEntrar } from '@/funcionalidades/auth/TelaEntrar'
import { criarClienteFalso, type ClienteFalso } from './clienteFalso'

/** Mostra a rota atual, para o teste conferir redirecionamentos. */
export function LocalAtual() {
  const local = useLocation()
  return <span data-testid="local-atual">{local.pathname}</span>
}

interface OpcoesRenderizacao {
  rota?: string
  clienteFalso?: ClienteFalso
  queryClient?: QueryClient
}

/** QueryClient isolado para cada teste, sem novas tentativas nem cache entre testes. */
export function criarQueryClientDeTeste() {
  return new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } })
}

/** Renderiza qualquer árvore dentro do roteador em memória e do provider de sessão. */
export function renderizarComSessao(
  arvore: ReactNode,
  {
    rota = '/',
    clienteFalso = criarClienteFalso(),
    queryClient = criarQueryClientDeTeste(),
  }: OpcoesRenderizacao = {},
) {
  const resultado = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[rota]}>
        <SessaoProvider cliente={clienteFalso.cliente}>
          {arvore}
          <LocalAtual />
        </SessaoProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return { ...resultado, clienteFalso, queryClient }
}

/** Rotas mínimas de teste: `/entrar` aberta e duas rotas protegidas. */
export function RotasDeTeste() {
  return (
    <Routes>
      <Route path="/entrar" element={<TelaEntrar />} />
      <Route element={<RotaProtegida />}>
        <Route path="/" element={<h1>Tela inicial de teste</h1>} />
        <Route path="/qualquer-rota-protegida" element={<h1>Rota protegida de teste</h1>} />
      </Route>
    </Routes>
  )
}
