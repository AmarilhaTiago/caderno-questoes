import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { criarClienteFalso, sessaoFalsa } from '@/test/clienteFalso'
import { RotasDeTeste, renderizarComSessao } from '@/test/renderizar'

describe('RotaProtegida', () => {
  it('sem sessão redireciona para /entrar', async () => {
    renderizarComSessao(<RotasDeTeste />, { rota: '/qualquer-rota-protegida' })

    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeInTheDocument()
    expect(screen.getByTestId('local-atual')).toHaveTextContent('/entrar')
    expect(screen.queryByText('Rota protegida de teste')).not.toBeInTheDocument()
  })

  it('depois de entrar volta para a rota pedida', async () => {
    renderizarComSessao(<RotasDeTeste />, { rota: '/qualquer-rota-protegida' })
    const usuario = userEvent.setup()

    await usuario.type(await screen.findByLabelText('E-mail'), 'tiago@caderno.local')
    await usuario.type(screen.getByLabelText('Senha'), 'senha-local-123')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(
      await screen.findByRole('heading', { name: 'Rota protegida de teste' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('local-atual')).toHaveTextContent('/qualquer-rota-protegida')
  })

  it('logado em /entrar vai para a tela inicial', async () => {
    renderizarComSessao(<RotasDeTeste />, {
      rota: '/entrar',
      clienteFalso: criarClienteFalso({ sessao: sessaoFalsa() }),
    })

    expect(
      await screen.findByRole('heading', { name: 'Tela inicial de teste' }),
    ).toBeInTheDocument()
    expect(screen.getByTestId('local-atual')).toHaveTextContent(/^\/$/)
  })
})
