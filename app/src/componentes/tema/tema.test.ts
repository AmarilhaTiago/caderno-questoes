import {
  CHAVE_TEMA,
  aplicarTemaInicial,
  gravarPreferencia,
  lerPreferencia,
  resolverTema,
} from './tema'

function simularSistema(escuro: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((consulta: string) => ({
      matches: escuro && consulta === '(prefers-color-scheme: dark)',
      media: consulta,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )
}

describe('tema', () => {
  it('sem preferência usa o tema do sistema', () => {
    simularSistema(true)
    aplicarTemaInicial()
    expect(document.documentElement).toHaveClass('dark')

    document.documentElement.className = ''
    simularSistema(false)
    aplicarTemaInicial()
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('resolve o tema efetivo a partir da preferência', () => {
    expect(resolverTema('claro', true)).toBe('claro')
    expect(resolverTema('escuro', false)).toBe('escuro')
    expect(resolverTema('sistema', true)).toBe('escuro')
    expect(resolverTema('sistema', false)).toBe('claro')
  })

  it('grava e lê a preferência no aparelho', () => {
    expect(lerPreferencia()).toBe('sistema')
    gravarPreferencia('escuro')
    expect(localStorage.getItem(CHAVE_TEMA)).toBe('escuro')
    expect(lerPreferencia()).toBe('escuro')
    localStorage.setItem(CHAVE_TEMA, 'valor-invalido')
    expect(lerPreferencia()).toBe('sistema')
  })

  it('sem localStorage cai no tema do sistema', () => {
    simularSistema(true)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })

    expect(lerPreferencia()).toBe('sistema')
    expect(() => gravarPreferencia('claro')).not.toThrow()
    aplicarTemaInicial()
    expect(document.documentElement).toHaveClass('dark')
  })
})
