import { AuthApiError, type Session } from '@supabase/supabase-js'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { criarClienteFalso } from '@/test/clienteFalso'
import { RotasDeTeste, renderizarComSessao } from '@/test/renderizar'

async function preencher(email: string, senha: string) {
  const usuario = userEvent.setup()
  await usuario.type(await screen.findByLabelText('E-mail'), email)
  await usuario.type(screen.getByLabelText('Senha'), senha)
  return usuario
}

describe('TelaEntrar', () => {
  it('envia e-mail e senha e mostra Entrando… durante o envio', async () => {
    const clienteFalso = criarClienteFalso()
    let responder: (() => void) | undefined
    clienteFalso.auth.signInWithPassword.mockImplementationOnce(
      () =>
        new Promise((resolver) => {
          responder = () =>
            resolver({ data: { session: null as Session | null, user: null }, error: null })
        }),
    )
    renderizarComSessao(<RotasDeTeste />, { rota: '/entrar', clienteFalso })

    const usuario = await preencher('tiago@caderno.local', 'senha-local-123')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(clienteFalso.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'tiago@caderno.local',
      password: 'senha-local-123',
    })
    const botao = screen.getByRole('button', { name: 'Entrando…' })
    expect(botao).toBeDisabled()

    responder?.()
    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeEnabled()
  })

  it('mostra E-mail ou senha incorretos quando a senha está errada', async () => {
    const clienteFalso = criarClienteFalso()
    clienteFalso.auth.signInWithPassword.mockResolvedValueOnce({
      data: { session: null, user: null },
      error: new AuthApiError('Invalid login credentials', 400, 'invalid_credentials'),
    })
    renderizarComSessao(<RotasDeTeste />, { rota: '/entrar', clienteFalso })

    const usuario = await preencher('tiago@caderno.local', 'errada-123')
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos.')
    expect(screen.getByTestId('local-atual')).toHaveTextContent('/entrar')
  })

  it('não envia com campos vazios', async () => {
    const { clienteFalso } = renderizarComSessao(<RotasDeTeste />, { rota: '/entrar' })
    const usuario = userEvent.setup()

    await usuario.click(await screen.findByRole('button', { name: 'Entrar' }))

    expect(screen.getByLabelText('E-mail')).toBeRequired()
    expect(screen.getByLabelText('Senha')).toBeRequired()
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('type', 'email')
    expect(clienteFalso.auth.signInWithPassword).not.toHaveBeenCalled()
  })

  it('campos têm rótulos e autocomplete', async () => {
    renderizarComSessao(<RotasDeTeste />, { rota: '/entrar' })

    expect(await screen.findByLabelText('E-mail')).toHaveAttribute('autocomplete', 'email')
    expect(screen.getByLabelText('Senha')).toHaveAttribute('autocomplete', 'current-password')
    expect(screen.getByLabelText('Senha')).toHaveAttribute('type', 'password')
  })

  it('não oferece cadastro', async () => {
    const { container } = renderizarComSessao(<RotasDeTeste />, { rota: '/entrar' })
    await screen.findByRole('button', { name: 'Entrar' })

    expect(container.textContent).not.toMatch(/cadastr|criar conta|registrar/i)
    for (const link of screen.queryAllByRole('link')) {
      expect(link.getAttribute('href') ?? '').not.toMatch(/cadastr|criar|registr|signup/i)
    }
  })
})
