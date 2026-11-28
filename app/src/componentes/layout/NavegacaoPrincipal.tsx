import { NavLink } from 'react-router'
import { useSessao } from '@/funcionalidades/auth/useSessao'
import { ITENS_DE_NAVEGACAO } from './itensDeNavegacao'

const base = 'flex items-center rounded-lg font-medium'
const ativo = 'bg-blue-100 font-bold text-blue-950 dark:bg-blue-900 dark:text-white'
const inativo = 'text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700'

function classeDoItem({ isActive }: { isActive: boolean }) {
  return `${base} ${isActive ? ativo : inativo}`
}

/** Barra inferior no celular e barra lateral no PC (≥ 1024 px); a rota atual tem aria-current. */
export function NavegacaoPrincipal() {
  const { sair } = useSessao()

  return (
    <>
      <nav
        aria-label="Navegação lateral"
        className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-slate-300 bg-white px-3 pt-20 pb-4 lg:flex dark:border-slate-700 dark:bg-slate-800"
      >
        <ul className="flex flex-col gap-1">
          {ITENS_DE_NAVEGACAO.filter((item) => item.lateral).map((item) => (
            <li key={item.rota}>
              <NavLink
                to={item.rota}
                end={item.rota === '/'}
                className={(estado) => `${classeDoItem(estado)} min-h-11 px-3`}
              >
                {item.rotulo}
              </NavLink>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => void sair()}
          className={`${base} ${inativo} mt-auto min-h-11 px-3`}
        >
          Sair
        </button>
      </nav>

      <nav
        aria-label="Navegação inferior"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-300 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden dark:border-slate-700 dark:bg-slate-800"
      >
        <ul className="grid grid-cols-5 gap-1 p-1">
          {ITENS_DE_NAVEGACAO.filter((item) => item.inferior).map((item) => (
            <li key={item.rota}>
              <NavLink
                to={item.rota}
                end={item.rota === '/'}
                className={(estado) =>
                  `${classeDoItem(estado)} min-h-14 justify-center px-1 text-sm`
                }
              >
                {item.rotulo}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
