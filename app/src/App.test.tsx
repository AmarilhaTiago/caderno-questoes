import { render, screen } from '@testing-library/react'
import { App } from './App'
import { diasAteAProva } from './lib/datas'

describe('App (esqueleto)', () => {
  it('mostra o título e a contagem regressiva', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Caderno de Questões' })).toBeInTheDocument()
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
