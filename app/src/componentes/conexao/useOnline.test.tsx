import { renderHook } from '@testing-library/react'
import { mudarConexao } from '@/test/conexao'
import { useOnline } from './useOnline'

describe('useOnline', () => {
  it('devolve o estado da conexão e reage aos eventos', () => {
    const { result } = renderHook(() => useOnline())
    expect(result.current).toBe(true)

    mudarConexao(false)
    expect(result.current).toBe(false)

    mudarConexao(true)
    expect(result.current).toBe(true)
  })
})
