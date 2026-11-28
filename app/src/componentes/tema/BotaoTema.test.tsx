import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CHAVE_TEMA } from './tema'
import { BotaoTema } from './BotaoTema'

describe('BotaoTema', () => {
  it('alterna o tema e salva a escolha', async () => {
    const usuario = userEvent.setup()
    render(<BotaoTema />)

    await usuario.click(screen.getByRole('button', { name: 'Usar tema escuro' }))
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem(CHAVE_TEMA)).toBe('escuro')

    await usuario.click(screen.getByRole('button', { name: 'Usar tema claro' }))
    expect(document.documentElement).not.toHaveClass('dark')
    expect(localStorage.getItem(CHAVE_TEMA)).toBe('claro')
  })
})
