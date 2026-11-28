import type { ReactNode } from 'react'
import { useTituloDaPagina } from './useTituloDaPagina'

/** Moldura de cada tela: `<h1>` e título da aba. */
export function Pagina({ titulo, children }: { titulo: string; children?: ReactNode }) {
  useTituloDaPagina(titulo)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <h1 className="text-2xl font-bold">{titulo}</h1>
      {children}
    </div>
  )
}
