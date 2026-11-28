import { useSyncExternalStore } from 'react'

function assinar(ouvinte: () => void) {
  window.addEventListener('online', ouvinte)
  window.addEventListener('offline', ouvinte)
  return () => {
    window.removeEventListener('online', ouvinte)
    window.removeEventListener('offline', ouvinte)
  }
}

const estaOnline = () => navigator.onLine

/**
 * Estado da conexão do aparelho. Sem offline no MVP (ADR-0002): telas que gravam
 * usam este hook para desabilitar os botões enquanto estiver `false`.
 */
export function useOnline(): boolean {
  return useSyncExternalStore(assinar, estaOnline, () => true)
}
