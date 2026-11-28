import type { ClienteSupabase } from '@/lib/supabase'

/**
 * Chaves de consulta. Tudo de tentativas começa com `['tentativas']` e tudo do painel com
 * `['estatisticas']`, para invalidar por prefixo cobrindo as telas futuras.
 */
export const chavesTentativas = {
  todas: ['tentativas'] as const,
  ultimas: ['tentativas', 'ultimas'] as const,
}

export const chavesEstatisticas = {
  todas: ['estatisticas'] as const,
}

export interface TentativaResumo {
  id: string
  extId: string
  acertou: boolean
  confianca: string
  criadaEm: string
}

export async function buscarUltimasTentativas(
  cliente: ClienteSupabase,
  limite = 5,
): Promise<TentativaResumo[]> {
  const { data, error } = await cliente
    .from('tentativas')
    .select('id, acertou, confianca, created_at, questoes(ext_id)')
    .order('created_at', { ascending: false })
    .limit(limite)
  if (error) throw error
  return data.map((linha) => ({
    id: linha.id,
    extId: linha.questoes?.ext_id ?? '—',
    acertou: linha.acertou,
    confianca: linha.confianca,
    criadaEm: linha.created_at,
  }))
}
