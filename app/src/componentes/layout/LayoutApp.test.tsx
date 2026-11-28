import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { criarClienteFalso, sessaoFalsa } from '@/test/clienteFalso'
import { mudarConexao } from '@/test/conexao'
import { renderizarComSessao } from '@/test/renderizar'
import { LayoutApp } from './LayoutApp'

const AVISO = 'Sem conexão. Nada será salvo até a conexão voltar.'

describe('LayoutApp', () => {
  it('mostra e esconde o aviso de sem conexão', async () => {
    renderizarComSessao(
      <Routes>
        <Route element={<LayoutApp />}>
          <Route path="/" element={<h1>Conteúdo</h1>} />
        </Route>
      </Routes>,
      { clienteFalso: criarClienteFalso({ sessao: sessaoFalsa() }) },
    )
    expect(await screen.findByRole('heading', { name: 'Conteúdo' })).toBeInTheDocument()
    expect(screen.queryByText(AVISO)).not.toBeInTheDocument()

    mudarConexao(false)
    expect(screen.getByRole('status')).toHaveTextContent(AVISO)

    mudarConexao(true)
    expect(screen.queryByText(AVISO)).not.toBeInTheDocument()
  })
})
