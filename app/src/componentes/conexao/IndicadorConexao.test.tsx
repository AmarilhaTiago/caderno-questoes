import { render, screen } from '@testing-library/react'
import { mudarConexao } from '@/test/conexao'
import { IndicadorConexao } from './IndicadorConexao'

describe('IndicadorConexao', () => {
  it('alterna entre online e sem conexão com os eventos do navegador', () => {
    render(<IndicadorConexao />)
    expect(screen.getByText('online')).toBeInTheDocument()

    mudarConexao(false)
    expect(screen.getByText('sem conexão')).toBeInTheDocument()
    expect(screen.queryByText('online')).not.toBeInTheDocument()

    mudarConexao(true)
    expect(screen.getByText('online')).toBeInTheDocument()
  })
})
