import { QueryClient } from '@tanstack/react-query'

/** Padrões do ADR-0002: sem offline, dados recarregados ao focar e ao reconectar. */
export function criarQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        retry: 1,
      },
    },
  })
}
