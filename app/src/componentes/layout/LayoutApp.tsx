import { Outlet } from 'react-router'
import { AvisoSemConexao } from '@/componentes/conexao/AvisoSemConexao'
import { useSincronizacaoTentativas } from '@/funcionalidades/tentativas/useSincronizacaoTentativas'
import { Cabecalho } from './Cabecalho'
import { NavegacaoPrincipal } from './NavegacaoPrincipal'

/** Moldura das telas logadas: cabeçalho, aviso de conexão, conteúdo e navegação. */
export function LayoutApp() {
  // Só existe logado: o logout desmonta o layout e encerra a assinatura do Realtime.
  const sincronizacao = useSincronizacaoTentativas()

  return (
    <div
      data-sincronizacao={sincronizacao}
      className="min-h-dvh bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100"
    >
      <Cabecalho />
      <NavegacaoPrincipal />
      <div className="lg:pl-60">
        <AvisoSemConexao />
        {/* Espaço no fim para a barra inferior fixa não cobrir o conteúdo no celular. */}
        <main className="px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:px-8 lg:pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
