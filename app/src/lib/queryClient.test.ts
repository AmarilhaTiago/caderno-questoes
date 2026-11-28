import { criarQueryClient } from './queryClient'

describe('criarQueryClient', () => {
  it('usa os padrões do ADR-0002', () => {
    const consultas = criarQueryClient().getDefaultOptions().queries
    expect(consultas).toMatchObject({
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      staleTime: 30_000,
      retry: 1,
    })
  })

  it('cria um cliente novo a cada chamada', () => {
    expect(criarQueryClient()).not.toBe(criarQueryClient())
  })
})
