import type { Session } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'
import type { ClienteSupabase } from '@/lib/supabase'

export interface ValorSessao {
  sessao: Session | null
  /** Verdadeiro até a sessão salva no aparelho ser lida. */
  carregando: boolean
  /** Devolve a mensagem de erro em português, ou `null` se entrou. */
  entrar: (email: string, senha: string) => Promise<string | null>
  sair: () => Promise<void>
  cliente: ClienteSupabase
}

export const ContextoSessao = createContext<ValorSessao | null>(null)

export function useSessao(): ValorSessao {
  const valor = useContext(ContextoSessao)
  if (!valor) throw new Error('useSessao precisa estar dentro de <SessaoProvider>')
  return valor
}

/** Cliente Supabase do app (o real, ou o duplo injetado nos testes). */
export function useCliente(): ClienteSupabase {
  return useSessao().cliente
}
