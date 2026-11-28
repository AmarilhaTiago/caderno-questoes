/** Chave no localStorage. O script inline do index.html usa a mesma chave. */
export const CHAVE_TEMA = 'caderno.tema'

export type PreferenciaTema = 'sistema' | 'claro' | 'escuro'
export type Tema = 'claro' | 'escuro'

const PREFERENCIAS: readonly string[] = ['sistema', 'claro', 'escuro']
const CONSULTA_ESCURO = '(prefers-color-scheme: dark)'

export function lerPreferencia(): PreferenciaTema {
  try {
    const valor = localStorage.getItem(CHAVE_TEMA)
    return valor && PREFERENCIAS.includes(valor) ? (valor as PreferenciaTema) : 'sistema'
  } catch {
    return 'sistema'
  }
}

/** Devolve `false` se o aparelho não deixou gravar (localStorage indisponível). */
export function gravarPreferencia(preferencia: PreferenciaTema): boolean {
  try {
    localStorage.setItem(CHAVE_TEMA, preferencia)
    return true
  } catch {
    return false
  }
}

function midiaEscura(): MediaQueryList | null {
  return typeof window.matchMedia === 'function' ? window.matchMedia(CONSULTA_ESCURO) : null
}

export function sistemaEstaEscuro(): boolean {
  return midiaEscura()?.matches ?? false
}

export function resolverTema(preferencia: PreferenciaTema, sistemaEscuro: boolean): Tema {
  if (preferencia === 'sistema') return sistemaEscuro ? 'escuro' : 'claro'
  return preferencia
}

// Sem localStorage, a escolha vale só até recarregar.
let preferenciaEmMemoria: PreferenciaTema | undefined

export function preferenciaAtual(): PreferenciaTema {
  return preferenciaEmMemoria ?? lerPreferencia()
}

/** Aplica no <html> o tema da preferência atual. O index.html faz o mesmo antes do React. */
export function aplicarTemaInicial() {
  const tema = resolverTema(preferenciaAtual(), sistemaEstaEscuro())
  document.documentElement.classList.toggle('dark', tema === 'escuro')
}

// Armazém para o useSyncExternalStore: quem escuta é avisado quando a preferência
// muda aqui ou quando o tema do sistema muda.
const ouvintes = new Set<() => void>()

function atualizar() {
  aplicarTemaInicial()
  ouvintes.forEach((ouvinte) => ouvinte())
}

export function definirPreferencia(preferencia: PreferenciaTema) {
  preferenciaEmMemoria = gravarPreferencia(preferencia) ? undefined : preferencia
  atualizar()
}

export function assinarTema(ouvinte: () => void) {
  ouvintes.add(ouvinte)
  const midia = midiaEscura()
  midia?.addEventListener?.('change', atualizar)
  return () => {
    ouvintes.delete(ouvinte)
    midia?.removeEventListener?.('change', atualizar)
  }
}
