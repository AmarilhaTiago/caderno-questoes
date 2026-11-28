import { useQuery } from '@tanstack/react-query'
import { useCliente } from '@/funcionalidades/auth/useSessao'
import { buscarUltimasTentativas, chavesTentativas } from './consultas'

export function useUltimasTentativas() {
  const cliente = useCliente()
  return useQuery({
    queryKey: chavesTentativas.ultimas,
    queryFn: () => buscarUltimasTentativas(cliente),
  })
}
