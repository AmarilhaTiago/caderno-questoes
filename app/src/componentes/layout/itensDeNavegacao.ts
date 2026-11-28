export interface ItemDeNavegacao {
  rota: string
  rotulo: string
  /** Aparece na barra inferior do celular (no máximo 5 itens). */
  inferior: boolean
  /** Aparece na barra lateral do PC. */
  lateral: boolean
}

export const ITENS_DE_NAVEGACAO: readonly ItemDeNavegacao[] = [
  { rota: '/', rotulo: 'Início', inferior: true, lateral: true },
  { rota: '/resolver', rotulo: 'Resolver', inferior: true, lateral: true },
  { rota: '/erros', rotulo: 'Erros', inferior: true, lateral: true },
  { rota: '/importar', rotulo: 'Importar', inferior: true, lateral: true },
  { rota: '/anki', rotulo: 'Anki', inferior: false, lateral: true },
  { rota: '/configuracoes', rotulo: 'Configurações', inferior: false, lateral: true },
  { rota: '/mais', rotulo: 'Mais', inferior: true, lateral: false },
]
