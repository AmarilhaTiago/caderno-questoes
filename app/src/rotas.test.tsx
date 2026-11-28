import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from './App'
import { criarClienteFalso, sessaoFalsa } from './test/clienteFalso'
import { renderizarComSessao } from './test/renderizar'

function logado() {
  return criarClienteFalso({ sessao: sessaoFalsa() })
}

describe('rotas', () => {
  it.each([
    ['/', 'Início'],
    ['/resolver', 'Resolver'],
    ['/erros', 'Meus erros'],
    ['/importar', 'Importar'],
    ['/anki', 'Anki'],
    ['/configuracoes', 'Configurações'],
    ['/mais', 'Mais'],
  ])('cada rota mostra seu título: %s → %s', async (rota, titulo) => {
    renderizarComSessao(<App />, { rota, clienteFalso: logado() })

    expect(await screen.findByRole('heading', { level: 1, name: titulo })).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe(`${titulo} · Caderno`))
  })

  it('rota inexistente mostra 404 com link para o início', async () => {
    renderizarComSessao(<App />, { rota: '/nao-existe', clienteFalso: logado() })

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole('link', { name: 'Voltar para o início' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Início' })).toBeInTheDocument()
    expect(screen.getByTestId('local-atual')).toHaveTextContent(/^\/$/)
  })

  it.each(['/', '/resolver', '/erros', '/importar', '/anki', '/configuracoes', '/mais', '/x'])(
    'sem sessão qualquer rota do app vai para /entrar: %s',
    async (rota) => {
      renderizarComSessao(<App />, { rota })

      expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument()
      expect(screen.getByTestId('local-atual')).toHaveTextContent('/entrar')
    },
  )

  it('/mais lista Anki, Configurações e Sair', async () => {
    renderizarComSessao(<App />, { rota: '/mais', clienteFalso: logado() })
    const principal = await screen.findByRole('main')

    expect(principal.querySelector('a[href="/anki"]')).toHaveTextContent('Anki')
    expect(principal.querySelector('a[href="/configuracoes"]')).toHaveTextContent('Configurações')
    expect(principal.querySelector('button')).toHaveTextContent('Sair')
  })
})
