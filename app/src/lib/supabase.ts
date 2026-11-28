import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

export type ClienteSupabase = SupabaseClient<Database>

interface Configuracao {
  url: string | undefined
  chave: string | undefined
}

/** Cria o cliente tipado com sessão persistente no aparelho (ADR-0003). */
export function criarClienteSupabase({ url, chave }: Configuracao): ClienteSupabase {
  if (!url || !chave) {
    throw new Error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY em app/.env.local')
  }
  return createClient<Database>(url, chave, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  })
}

let instancia: ClienteSupabase | undefined

/**
 * Cliente único do app, criado na primeira chamada. É preguiçoso para que importar
 * módulos que dependem dele (ex.: nos testes, com um duplo) não exija as variáveis.
 */
export function obterSupabase(): ClienteSupabase {
  instancia ??= criarClienteSupabase({
    url: import.meta.env.VITE_SUPABASE_URL,
    chave: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  })
  return instancia
}
