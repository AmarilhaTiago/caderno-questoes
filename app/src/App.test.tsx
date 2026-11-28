import { screen } from '@testing-library/react'
import { App } from './App'
import { diasAteAProva } from './lib/datas'
import { criarClienteFalso, sessaoFalsa } from './test/clienteFalso'
import { renderizarComSessao } from './test/renderizar'

describe('App', () => {
  it('logado, a tela inicial mostra o título e a contagem regressiva', async () => {
    renderizarComSessao(<App />, { clienteFalso: criarClienteFalso({ sessao: sessaoFalsa() }) })
    expect(await screen.findByRole('heading', { level: 1, name: 'Início' })).toBeInTheDocument()
    expect(screen.getByText(/dias para a prova da UFMS/)).toBeInTheDocument()
  })
})

describe('diasAteAProva', () => {
  const prova = new Date('2027-01-17T00:00:00-04:00')

  it('conta os dias que faltam', () => {
    expect(diasAteAProva(new Date('2027-01-10T00:00:00-04:00'), prova)).toBe(7)
  })

  it('nunca fica negativo depois da prova', () => {
    expect(diasAteAProva(new Date('2027-02-01T00:00:00-04:00'), prova)).toBe(0)
  })
})
