import type { AuthChangeEvent, Session, SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/database.types'

type OuvinteAuth = (evento: AuthChangeEvent, sessao: Session | null) => void

/** Sessão mínima para os testes de componente. */
export function sessaoFalsa(userId = 'usuario-1', email = 'tiago@caderno.local'): Session {
  return {
    access_token: `token-${userId}`,
    refresh_token: `refresh-${userId}`,
    expires_in: 3600,
    token_type: 'bearer',
    user: {
      id: userId,
      email,
      aud: 'authenticated',
      app_metadata: {},
      user_metadata: {},
      created_at: '2026-11-28T00:00:00Z',
    },
  }
}

interface OpcoesClienteFalso {
  /** Sessão salva no aparelho (o que `getSession` devolve). */
  sessao?: Session | null
  /** Se verdadeiro, `getSession` só resolve quando o teste chamar `resolverGetSession()`. */
  getSessionPendente?: boolean
}

/**
 * Duplo do cliente Supabase para testes de componente. Só implementa o que o app usa;
 * cada método é um `vi.fn` para o teste conferir as chamadas.
 */
export function criarClienteFalso(opcoes: OpcoesClienteFalso = {}) {
  const sessaoSalva = opcoes.sessao ?? null
  const ouvintes = new Set<OuvinteAuth>()
  let resolverPendente: (() => void) | undefined

  const auth = {
    getSession: vi.fn(() => {
      const resposta = { data: { session: sessaoSalva }, error: null }
      if (!opcoes.getSessionPendente) return Promise.resolve(resposta)
      return new Promise<typeof resposta>((resolver) => {
        resolverPendente = () => resolver(resposta)
      })
    }),
    onAuthStateChange: vi.fn((ouvinte: OuvinteAuth) => {
      ouvintes.add(ouvinte)
      return { data: { subscription: { unsubscribe: vi.fn(() => ouvintes.delete(ouvinte)) } } }
    }),
    signInWithPassword: vi.fn(
      async ({ email }: { email: string; password: string }) =>
        ({ data: { session: sessaoFalsa('usuario-1', email), user: null }, error: null }) as {
          data: { session: Session | null; user: null }
          error: unknown
        },
    ),
    signOut: vi.fn(async (_opcoes?: { scope?: 'global' | 'local' | 'others' }) => ({
      error: null,
    })),
  }

  return {
    cliente: { auth } as unknown as SupabaseClient<Database>,
    auth,
    /** Resolve o `getSession` pendente (opção `getSessionPendente`). */
    resolverGetSession: () => resolverPendente?.(),
    /** Simula um evento do Supabase Auth (ex.: sessão encerrada em outra aba). */
    emitir: (evento: AuthChangeEvent, sessao: Session | null) =>
      ouvintes.forEach((ouvinte) => ouvinte(evento, sessao)),
  }
}

export type ClienteFalso = ReturnType<typeof criarClienteFalso>
