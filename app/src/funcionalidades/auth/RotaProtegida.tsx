import { Navigate, Outlet, useLocation } from 'react-router'
import { TelaCarregando } from '@/componentes/TelaCarregando'
import { useSessao } from './useSessao'

/** Estado de navegação que `/entrar` usa para voltar à rota pedida. */
export interface EstadoRedirecionamento {
  de?: { pathname: string; search?: string; hash?: string }
}

/** Rota de layout: sem sessão, manda para `/entrar` guardando de onde veio. */
export function RotaProtegida() {
  const { sessao, carregando } = useSessao()
  const local = useLocation()

  if (carregando) return <TelaCarregando />
  if (!sessao) {
    const estado: EstadoRedirecionamento = { de: local }
    return <Navigate to="/entrar" replace state={estado} />
  }
  return <Outlet />
}
