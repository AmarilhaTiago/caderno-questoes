import { useSyncExternalStore } from 'react'
import {
  assinarTema,
  definirPreferencia,
  preferenciaAtual,
  resolverTema,
  sistemaEstaEscuro,
  type PreferenciaTema,
  type Tema,
} from './tema'

export function useTema(): {
  preferencia: PreferenciaTema
  tema: Tema
  definirPreferencia: (preferencia: PreferenciaTema) => void
} {
  const preferencia = useSyncExternalStore(assinarTema, preferenciaAtual)
  const sistemaEscuro = useSyncExternalStore(assinarTema, sistemaEstaEscuro)
  return { preferencia, tema: resolverTema(preferencia, sistemaEscuro), definirPreferencia }
}
