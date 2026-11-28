import { focusManager } from '@tanstack/react-query'
import { act, screen, waitFor } from '@testing-library/react'
import { criarQueryClient } from '@/lib/queryClient'
import { criarClienteFalso, sessaoFalsa } from '@/test/clienteFalso'
import { renderizarComSessao } from '@/test/renderizar'
import { useUltimasTentativas } from './useUltimasTentativas'

function Sonda() {
  const { data } = useUltimasTentativas()
  return <p>{data ? `${data.length} tentativas` : 'carregando'}</p>
}

afterEach(() => {
  focusManager.setFocused(undefined)
})

describe('refetch ao focar', () => {
  it('recarrega as tentativas ao voltar o foco', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa(), tentativas: [] })
    // Os padrões reais do app (staleTime de 30 s e refetchOnWindowFocus).
    renderizarComSessao(<Sonda />, { clienteFalso, queryClient: criarQueryClient() })
    await screen.findByText('0 tentativas')
    expect(clienteFalso.from).toHaveBeenCalledTimes(1)

    // Passado o staleTime, os dados ficam velhos.
    const agora = Date.now()
    vi.spyOn(Date, 'now').mockReturnValue(agora + 31_000)

    act(() => focusManager.setFocused(false))
    act(() => focusManager.setFocused(true))

    await waitFor(() => expect(clienteFalso.from).toHaveBeenCalledTimes(2))
  })

  it('não recarrega ao focar enquanto os dados estão frescos', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa(), tentativas: [] })
    renderizarComSessao(<Sonda />, { clienteFalso, queryClient: criarQueryClient() })
    await screen.findByText('0 tentativas')

    act(() => focusManager.setFocused(false))
    act(() => focusManager.setFocused(true))

    expect(clienteFalso.from).toHaveBeenCalledTimes(1)
  })
})
