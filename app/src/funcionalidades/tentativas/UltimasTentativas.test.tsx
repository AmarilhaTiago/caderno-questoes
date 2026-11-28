import { screen, within } from '@testing-library/react'
import { criarClienteFalso, sessaoFalsa, type LinhaTentativaFalsa } from '@/test/clienteFalso'
import { renderizarComSessao } from '@/test/renderizar'
import { UltimasTentativas } from './UltimasTentativas'

function tentativa(n: number, extras: Partial<LinhaTentativaFalsa> = {}): LinhaTentativaFalsa {
  return {
    id: `t${n}`,
    acertou: n % 2 === 0,
    confianca: 'certeza',
    // 28/11/2026, 14:0n em Campo Grande (UTC-4) = 18:0n UTC
    created_at: `2026-11-28T18:0${n}:00+00:00`,
    questoes: { ext_id: `exemplo-q0${n}` },
    ...extras,
  }
}

describe('UltimasTentativas', () => {
  it('mostra as 5 mais recentes', async () => {
    const linhas = [1, 2, 3, 4, 5, 6, 7].map((n) => tentativa(n))
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa(), tentativas: linhas })
    renderizarComSessao(<UltimasTentativas />, { clienteFalso })

    const secao = screen.getByRole('region', { name: 'Últimas tentativas' })
    const itens = await within(secao).findAllByRole('listitem')

    expect(clienteFalso.from).toHaveBeenCalledWith('tentativas')
    expect(itens.map((item) => item.getAttribute('data-tentativa-id'))).toEqual([
      't7',
      't6',
      't5',
      't4',
      't3',
    ])
    expect(itens[0]).toHaveTextContent('exemplo-q07')
    expect(itens[0]).toHaveTextContent('errou')
    expect(itens[0]).toHaveTextContent('certeza')
    expect(itens[0]).toHaveTextContent('14:07')
    expect(itens[1]).toHaveTextContent('acertou')
  })

  it('mostra a confiança em português', async () => {
    const clienteFalso = criarClienteFalso({
      sessao: sessaoFalsa(),
      tentativas: [tentativa(1, { confianca: 'duvida' }), tentativa(2, { confianca: 'chute' })],
    })
    renderizarComSessao(<UltimasTentativas />, { clienteFalso })

    expect(await screen.findByText(/dúvida/)).toBeInTheDocument()
    expect(screen.getByText(/chute/)).toBeInTheDocument()
  })

  it('mostra mensagem quando vazia', async () => {
    const clienteFalso = criarClienteFalso({ sessao: sessaoFalsa(), tentativas: [] })
    renderizarComSessao(<UltimasTentativas />, { clienteFalso })

    expect(await screen.findByText('Nenhuma questão resolvida ainda.')).toBeInTheDocument()
    expect(screen.queryAllByRole('listitem')).toHaveLength(0)
  })
})
