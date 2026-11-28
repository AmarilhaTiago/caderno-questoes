import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '@/App'
import { criarClienteFalso, sessaoFalsa } from '@/test/clienteFalso'
import { renderizarComSessao } from '@/test/renderizar'

describe('SessaoProvider', () => {
  it('mostra Carregando… e depois a tela protegida quando há sessão salva', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa(), getSessionPendente: true })
    renderizarComSessao(<App />, { rota: '/', clienteFalso })

    expect(screen.getByText('Carregando…')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Entrar' })).not.toBeInTheDocument()

    await act(async () => clienteFalso.resolverGetSession())

    expect(await screen.findByRole('button', { name: 'Sair' })).toBeInTheDocument()
    expect(screen.queryByText('Carregando…')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Entrar' })).not.toBeInTheDocument()
    expect(screen.getByTestId('local-atual')).toHaveTextContent(/^\/$/)
  })

  it('sair chama signOut e volta para /entrar', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa() })
    renderizarComSessao(<App />, { rota: '/', clienteFalso })

    await userEvent.setup().click(await screen.findByRole('button', { name: 'Sair' }))

    expect(clienteFalso.auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByTestId('local-atual')).toHaveTextContent('/entrar')
  })

  it('segue os eventos do Supabase Auth (sessão encerrada em outra aba)', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa() })
    renderizarComSessao(<App />, { rota: '/', clienteFalso })
    await screen.findByRole('button', { name: 'Sair' })

    act(() => clienteFalso.emitir('SIGNED_OUT', null))

    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument()
  })
})
