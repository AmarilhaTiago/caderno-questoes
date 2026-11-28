import { StrictMode } from 'react'
import { act, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { LayoutApp } from '@/componentes/layout/LayoutApp'
import { RotaProtegida } from '@/funcionalidades/auth/RotaProtegida'
import { useSessao } from '@/funcionalidades/auth/useSessao'
import { criarClienteFalso, sessaoFalsa, type ClienteFalso } from '@/test/clienteFalso'
import { mudarConexao } from '@/test/conexao'
import { renderizarComSessao } from '@/test/renderizar'
import { useSincronizacaoTentativas } from './useSincronizacaoTentativas'

function Sonda() {
  const { sessao } = useSessao()
  useSincronizacaoTentativas()
  return <p>{sessao ? `logado como ${sessao.user.id}` : 'sem sessão'}</p>
}

async function montarSonda(clienteFalso: ClienteFalso) {
  const resultado = renderizarComSessao(<Sonda />, { clienteFalso })
  await screen.findByText(/logado como/)
  await waitFor(() => expect(clienteFalso.canais.length).toBeGreaterThan(0))
  return resultado
}

describe('useSincronizacaoTentativas', () => {
  it('assina INSERT em tentativas filtrando pelo usuário', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa('U') })
    renderizarComSessao(
      <Routes>
        <Route element={<LayoutApp />}>
          <Route path="/" element={<h1>Conteúdo</h1>} />
        </Route>
      </Routes>,
      { clienteFalso },
    )

    await waitFor(() => expect(clienteFalso.canais).toHaveLength(1))
    const [canal] = clienteFalso.canais
    expect(canal?.on).toHaveBeenCalledWith(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'tentativas', filter: 'user_id=eq.U' },
      expect.any(Function),
    )
    expect(canal?.subscribe).toHaveBeenCalled()
  })

  it('evento de INSERT invalida tentativas e estatisticas', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa('U') })
    const { queryClient } = await montarSonda(clienteFalso)
    queryClient.setQueryData(['tentativas', 'ultimas'], [])
    queryClient.setQueryData(['estatisticas', 'x'], {})
    queryClient.setQueryData(['outra-coisa'], {})

    act(() => clienteFalso.emitirMudanca({ eventType: 'INSERT', new: { id: 't1' } }))

    expect(queryClient.getQueryState(['tentativas', 'ultimas'])?.isInvalidated).toBe(true)
    expect(queryClient.getQueryState(['estatisticas', 'x'])?.isInvalidated).toBe(true)
    expect(queryClient.getQueryState(['outra-coisa'])?.isInvalidated).toBe(false)
  })

  it('remove o canal ao desmontar', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa('U') })
    const { unmount } = await montarSonda(clienteFalso)
    const [canal] = clienteFalso.canais

    unmount()

    expect(clienteFalso.removeChannel).toHaveBeenCalledWith(canal)
  })

  it('remove o canal quando a sessão termina (logout)', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa('U') })
    await montarSonda(clienteFalso)
    const [canal] = clienteFalso.canais

    act(() => clienteFalso.emitir('SIGNED_OUT', null))

    await screen.findByText('sem sessão')
    expect(clienteFalso.removeChannel).toHaveBeenCalledWith(canal)
    expect(clienteFalso.canais).toHaveLength(1)
  })

  it('refaz a assinatura quando o usuário muda', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa('U1') })
    await montarSonda(clienteFalso)
    const [canalU1] = clienteFalso.canais

    act(() => clienteFalso.emitir('SIGNED_IN', sessaoFalsa('U2')))

    await screen.findByText('logado como U2')
    expect(clienteFalso.removeChannel).toHaveBeenCalledWith(canalU1)
    expect(clienteFalso.canais).toHaveLength(2)
    expect(clienteFalso.canais[1]?.on).toHaveBeenCalledWith(
      'postgres_changes',
      expect.objectContaining({ filter: 'user_id=eq.U2' }),
      expect.any(Function),
    )
  })

  it('invalida tentativas quando a conexão volta', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa('U') })
    const { queryClient } = await montarSonda(clienteFalso)
    queryClient.setQueryData(['tentativas', 'ultimas'], [])

    mudarConexao(false)
    expect(queryClient.getQueryState(['tentativas', 'ultimas'])?.isInvalidated).toBe(false)
    mudarConexao(true)

    expect(queryClient.getQueryState(['tentativas', 'ultimas'])?.isInvalidated).toBe(true)
  })

  it('no StrictMode (montar, desmontar, montar) cria um canal novo e assinado', async () => {
    // Como o LayoutApp: monta só depois da RotaProtegida, já com a sessão.
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa('U') })
    renderizarComSessao(
      <StrictMode>
        <Routes>
          <Route element={<RotaProtegida />}>
            <Route path="/" element={<Sonda />} />
          </Route>
        </Routes>
      </StrictMode>,
      { clienteFalso },
    )
    await screen.findByText('logado como U')
    await waitFor(() => expect(clienteFalso.canais.length).toBeGreaterThan(0))

    const vivos = clienteFalso.canais.filter(
      (canal) => !clienteFalso.removeChannel.mock.calls.some(([removido]) => removido === canal),
    )
    expect(vivos).toHaveLength(1)
    expect(vivos[0]?.registros).toHaveLength(1)
    expect(vivos[0]?.assinado).toBe(true)
  })

  it('invalida tentativas quando o canal (re)conecta, cobrindo eventos perdidos', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa('U') })
    const { queryClient } = await montarSonda(clienteFalso)
    queryClient.setQueryData(['tentativas', 'ultimas'], [])

    act(() => clienteFalso.canais[0]?.mudarStatus('SUBSCRIBED'))

    expect(queryClient.getQueryState(['tentativas', 'ultimas'])?.isInvalidated).toBe(true)
  })
})
