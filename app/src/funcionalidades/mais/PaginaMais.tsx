import { Link } from 'react-router'
import { Pagina } from '@/componentes/Pagina'
import { useSessao } from '@/funcionalidades/auth/useSessao'

const classeItem =
  'flex min-h-14 w-full items-center rounded-lg border border-slate-300 bg-white px-4 text-left text-lg font-medium hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700'

/** No celular, reúne o que não cabe na barra inferior. */
export function PaginaMais() {
  const { sair } = useSessao()

  return (
    <Pagina titulo="Mais">
      <ul className="flex flex-col gap-3">
        <li>
          <Link to="/anki" className={classeItem}>
            Anki
          </Link>
        </li>
        <li>
          <Link to="/configuracoes" className={classeItem}>
            Configurações
          </Link>
        </li>
        <li>
          <button type="button" onClick={() => void sair()} className={classeItem}>
            Sair
          </button>
        </li>
      </ul>
    </Pagina>
  )
}
