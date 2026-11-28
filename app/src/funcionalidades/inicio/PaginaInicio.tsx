import { Pagina } from '@/componentes/Pagina'
import { UltimasTentativas } from '@/funcionalidades/tentativas/UltimasTentativas'
import { diasAteAProva } from '@/lib/datas'

/** Tela inicial; vira o painel no E7. */
export function PaginaInicio() {
  const dias = diasAteAProva(new Date())

  return (
    <Pagina titulo="Início">
      <p className="text-lg">
        Faltam <strong>{dias}</strong> dias para a prova da UFMS.
      </p>
      <UltimasTentativas />
    </Pagina>
  )
}
