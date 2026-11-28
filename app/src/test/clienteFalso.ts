import type { AuthChangeEvent, Session, SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/database.types'

type OuvinteAuth = (evento: AuthChangeEvent, sessao: Session | null) => void

/** Linha devolvida pela consulta de tentativas (com a questão embutida). */
export interface LinhaTentativaFalsa {
  id: string
  acertou: boolean
  confianca: string
  created_at: string
  questoes: { ext_id: string } | null
}

/** Canal Realtime simulado: guarda o que foi registrado para o teste conferir e disparar. */
export interface CanalFalso {
  nome: string
  registros: { tipo: string; filtro: Record<string, string>; ouvinte: (carga: unknown) => void }[]
  on: ReturnType<typeof vi.fn>
  subscribe: ReturnType<typeof vi.fn>
  /** Simula o status que o Supabase manda ao assinar (ex.: 'SUBSCRIBED'). */
  mudarStatus: (status: string) => void
  removido: boolean
  assinado: boolean
}

function criarCanalFalso(nome: string): CanalFalso {
  let aoMudarStatus: ((status: string) => void) | undefined
  const canal: CanalFalso = {
    nome,
    registros: [],
    removido: false,
    assinado: false,
    on: vi.fn((tipo: string, filtro: Record<string, string>, ouvinte: (carga: unknown) => void) => {
      // Igual ao realtime-js: não aceita ouvintes depois do subscribe().
      if (canal.assinado) {
        throw new Error(`cannot add ${tipo} callbacks for ${nome} after subscribe()`)
      }
      canal.registros.push({ tipo, filtro, ouvinte })
      return canal
    }),
    subscribe: vi.fn((callback?: (status: string) => void) => {
      canal.assinado = true
      aoMudarStatus = callback
      return canal
    }),
    mudarStatus: (status) => aoMudarStatus?.(status),
  }
  return canal
}

/** Consulta encadeada mínima: select → order → limit, com a semântica do PostgREST. */
function criarConsultaFalsa(linhas: LinhaTentativaFalsa[]) {
  let ordenadas = [...linhas]
  const consulta = {
    select: vi.fn(() => consulta),
    order: vi.fn((coluna: keyof LinhaTentativaFalsa, { ascending = true } = {}) => {
      ordenadas = [...ordenadas].sort((a, b) => {
        const comparacao = String(a[coluna]).localeCompare(String(b[coluna]))
        return ascending ? comparacao : -comparacao
      })
      return consulta
    }),
    limit: vi.fn((quantidade: number) =>
      Promise.resolve({ data: ordenadas.slice(0, quantidade), error: null }),
    ),
  }
  return consulta
}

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
  /** Linhas que a tabela `tentativas` devolve. */
  tentativas?: LinhaTentativaFalsa[]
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

  const canais: CanalFalso[] = []
  const tabelas = { tentativas: opcoes.tentativas ?? [] }
  const from = vi.fn((tabela: keyof typeof tabelas) => criarConsultaFalsa(tabelas[tabela]))
  const channel = vi.fn((nome: string) => {
    // Igual ao realtime-js: um tópico ainda não removido é devolvido em vez de um novo.
    const existente = canais.find((canal) => canal.nome === nome && !canal.removido)
    if (existente) return existente
    const canal = criarCanalFalso(nome)
    canais.push(canal)
    return canal
  })
  const removeChannel = vi.fn(async (canal: CanalFalso) => {
    // Igual ao realtime-js: a remoção só termina depois do unsubscribe (assíncrono).
    await Promise.resolve()
    canal.removido = true
    return 'ok' as const
  })

  return {
    cliente: { auth, from, channel, removeChannel } as unknown as SupabaseClient<Database>,
    auth,
    from,
    channel,
    removeChannel,
    canais,
    tabelas,
    /** Dispara um evento `postgres_changes` em todos os canais ainda assinados. */
    emitirMudanca: (carga: unknown) =>
      canais
        .filter((canal) => !canal.removido)
        .forEach((canal) => canal.registros.forEach((registro) => registro.ouvinte(carga))),
    /** Resolve o `getSession` pendente (opção `getSessionPendente`). */
    resolverGetSession: () => resolverPendente?.(),
    /** Simula um evento do Supabase Auth (ex.: sessão encerrada em outra aba). */
    emitir: (evento: AuthChangeEvent, sessao: Session | null) =>
      ouvintes.forEach((ouvinte) => ouvinte(evento, sessao)),
  }
}

export type ClienteFalso = ReturnType<typeof criarClienteFalso>
