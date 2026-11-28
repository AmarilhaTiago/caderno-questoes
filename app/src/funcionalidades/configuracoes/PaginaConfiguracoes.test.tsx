import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CHAVE_TEMA } from '@/componentes/tema/tema'
import { renderizarComSessao } from '@/test/renderizar'
import { PaginaConfiguracoes } from './PaginaConfiguracoes'

describe('PaginaConfiguracoes', () => {
  it('permite voltar a seguir o tema do sistema', async () => {
    localStorage.setItem(CHAVE_TEMA, 'escuro')
    const usuario = userEvent.setup()
    renderizarComSessao(<PaginaConfiguracoes />)

    expect(screen.getByRole('radio', { name: 'Escuro' })).toBeChecked()

    await usuario.click(screen.getByRole('radio', { name: 'Seguir o sistema' }))

    expect(screen.getByRole('radio', { name: 'Seguir o sistema' })).toBeChecked()
    expect(localStorage.getItem(CHAVE_TEMA)).toBe('sistema')
    expect(document.documentElement).not.toHaveClass('dark')
  })
})
