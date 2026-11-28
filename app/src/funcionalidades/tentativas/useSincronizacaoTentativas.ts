import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useSessao } from '@/funcionalidades/auth/useSessao'
import { chavesEstatisticas, chavesTentativas } from './consultas'

export type EstadoSincronizacao = 'desligada' | 'conectando' | 'ativa'

// O realtime-js devolve o canal existente quando o tópico se repete, e a remoção é
// assíncrona: um tópico novo por assinatura evita reaproveitar um canal que ainda está
// saindo (remontagem do StrictMode, troca rápida de usuário).
let assinaturas = 0

/**
 * Mantém as consultas de tentativas e estatísticas em dia entre aparelhos (ADR-0002):
 * assina o Realtime de INSERT em `tentativas` do usuário e invalida as consultas a cada
 * evento. A assinatura acompanha a sessão: sai no logout e é refeita se o usuário muda.
 */
export function useSincronizacaoTentativas(): EstadoSincronizacao {
  const { sessao, cliente } = useSessao()
  const queryClient = useQueryClient()
  const userId = sessao?.user.id
  const [ativa, setAtiva] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return
    const invalidarTudo = () => {
      void queryClient.invalidateQueries({ queryKey: chavesTentativas.todas })
      void queryClient.invalidateQueries({ queryKey: chavesEstatisticas.todas })
    }
    const canal = cliente
      .channel(`tentativas:${userId}:${++assinaturas}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'tentativas', filter: `user_id=eq.${userId}` },
        invalidarTudo,
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setAtiva(userId)
          // Ao (re)conectar, eventos podem ter sido perdidos: recarrega.
          invalidarTudo()
        } else {
          setAtiva(null)
        }
      })
    return () => {
      void cliente.removeChannel(canal)
    }
  }, [cliente, queryClient, userId])

  useEffect(() => {
    // O Realtime reconecta sozinho; além disso, a volta da rede recarrega o que mudou.
    const aoVoltarConexao = () => {
      void queryClient.invalidateQueries({ queryKey: chavesTentativas.todas })
    }
    window.addEventListener('online', aoVoltarConexao)
    return () => window.removeEventListener('online', aoVoltarConexao)
  }, [queryClient])

  if (!userId) return 'desligada'
  return ativa === userId ? 'ativa' : 'conectando'
}
