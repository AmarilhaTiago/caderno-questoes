import { useEffect } from 'react'

/** Título da aba: "<Página> · Caderno". */
export function useTituloDaPagina(titulo: string) {
  useEffect(() => {
    document.title = `${titulo} · Caderno`
  }, [titulo])
}
