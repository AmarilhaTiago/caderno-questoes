import { screen } from '@testing-library/react'
import { renderizarComSessao } from '@/test/renderizar'
import { NavegacaoPrincipal } from './NavegacaoPrincipal'

function textos(elementos: Iterable<Element>) {
  return Array.from(elementos).map((elemento) => elemento.textContent)
}

describe('NavegacaoPrincipal', () => {
  it('marca a rota atual com aria-current', () => {
    renderizarComSessao(<NavegacaoPrincipal />, { rota: '/erros' })

    // Barra inferior (celular) e lateral (PC) estão no DOM; o CSS mostra uma delas.
    const itensErros = screen.getAllByRole('link', { name: 'Erros' })
    expect(itensErros).toHaveLength(2)
    for (const item of itensErros) expect(item).toHaveAttribute('aria-current', 'page')

    const outros = screen.getAllByRole('link').filter((link) => link.textContent !== 'Erros')
    expect(outros.length).toBeGreaterThan(0)
    for (const link of outros) expect(link).not.toHaveAttribute('aria-current')
  })

  it('a barra inferior tem 5 itens e a lateral tem todos', () => {
    renderizarComSessao(<NavegacaoPrincipal />)

    const inferior = screen.getByRole('navigation', { name: 'Navegação inferior' })
    expect(textos(inferior.querySelectorAll('a'))).toEqual([
      'Início',
      'Resolver',
      'Erros',
      'Importar',
      'Mais',
    ])

    const lateral = screen.getByRole('navigation', { name: 'Navegação lateral' })
    expect(textos(lateral.querySelectorAll('a'))).toEqual([
      'Início',
      'Resolver',
      'Erros',
      'Importar',
      'Anki',
      'Configurações',
    ])
    expect(lateral.querySelector('button')).toHaveTextContent('Sair')
  })
})
