import { Link } from 'react-router'
import { Pagina } from '@/componentes/Pagina'

export function PaginaNaoEncontrada() {
  return (
    <Pagina titulo="Página não encontrada">
      <p className="text-slate-700 dark:text-slate-300">Este endereço não existe no Caderno.</p>
      <Link
        to="/"
        className="flex min-h-11 w-fit items-center rounded-lg bg-blue-800 px-4 font-semibold text-white hover:bg-blue-900 dark:bg-blue-600 dark:hover:bg-blue-500"
      >
        Voltar para o início
      </Link>
    </Pagina>
  )
}
