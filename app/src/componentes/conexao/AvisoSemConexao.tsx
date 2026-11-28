import { useOnline } from './useOnline'

/** Faixa mostrada pelo layout quando o aparelho fica sem conexão. */
export function AvisoSemConexao() {
  const online = useOnline()
  if (online) return null

  return (
    <div
      role="status"
      className="border-b border-amber-700 bg-amber-100 px-4 py-2 text-center font-medium text-amber-950 dark:border-amber-400 dark:bg-amber-950 dark:text-amber-100"
    >
      Sem conexão. Nada será salvo até a conexão voltar.
    </div>
  )
}
