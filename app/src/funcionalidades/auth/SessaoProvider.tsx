import type { Session } from '@supabase/supabase-js'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { obterSupabase, type ClienteSupabase } from '@/lib/supabase'
import { mensagemDeErroDeLogin } from './mensagensDeErro'
import { ContextoSessao, type ValorSessao } from './useSessao'

interface Props {
  children: ReactNode
  /** Injetável para os testes; o padrão é o cliente real. */
  cliente?: ClienteSupabase
}

export function SessaoProvider({ children, cliente: clienteInjetado }: Props) {
  const [cliente] = useState(() => clienteInjetado ?? obterSupabase())
  const [sessao, setSessao] = useState<Session | null>(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true
    const atualizar = (nova: Session | null) => {
      if (!ativo) return
      setSessao(nova)
      setCarregando(false)
    }
    // getSession dá o primeiro valor; o ouvinte acompanha as mudanças (login, logout,
    // renovação do token, outra aba). Os dois entregam a mesma sessão, sem conflito.
    void cliente.auth.getSession().then(({ data }) => atualizar(data.session))
    const {
      data: { subscription },
    } = cliente.auth.onAuthStateChange((_evento, nova) => atualizar(nova))
    return () => {
      ativo = false
      subscription.unsubscribe()
    }
  }, [cliente])

  const entrar = useCallback(
    async (email: string, senha: string) => {
      try {
        const { data, error } = await cliente.auth.signInWithPassword({ email, password: senha })
        if (error) return mensagemDeErroDeLogin(error)
        if (data.session) setSessao(data.session)
        return null
      } catch (erro) {
        return mensagemDeErroDeLogin(erro)
      }
    },
    [cliente],
  )

  const sair = useCallback(async () => {
    // Escopo local: sair neste aparelho não derruba a sessão dos outros.
    await cliente.auth.signOut({ scope: 'local' })
    setSessao(null)
  }, [cliente])

  const valor = useMemo<ValorSessao>(
    () => ({ sessao, carregando, entrar, sair, cliente }),
    [sessao, carregando, entrar, sair, cliente],
  )

  return <ContextoSessao.Provider value={valor}>{children}</ContextoSessao.Provider>
}
