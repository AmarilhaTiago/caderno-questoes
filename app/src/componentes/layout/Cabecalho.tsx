import { Link } from 'react-router'
import { IndicadorConexao } from '@/componentes/conexao/IndicadorConexao'
import { BotaoTema } from '@/componentes/tema/BotaoTema'

export function Cabecalho() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-300 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-800/95">
      <div className="flex min-h-14 items-center justify-between gap-3 px-4">
        <Link to="/" className="flex min-h-11 items-center text-lg font-bold">
          Caderno
        </Link>
        <div className="flex items-center gap-2">
          <IndicadorConexao />
          <BotaoTema />
        </div>
      </div>
    </header>
  )
}
