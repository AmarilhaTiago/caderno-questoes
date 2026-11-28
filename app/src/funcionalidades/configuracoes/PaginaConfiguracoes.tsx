import { Pagina } from '@/componentes/Pagina'
import type { PreferenciaTema } from '@/componentes/tema/tema'
import { useTema } from '@/componentes/tema/useTema'

const OPCOES: { valor: PreferenciaTema; rotulo: string }[] = [
  { valor: 'sistema', rotulo: 'Seguir o sistema' },
  { valor: 'claro', rotulo: 'Claro' },
  { valor: 'escuro', rotulo: 'Escuro' },
]

export function PaginaConfiguracoes() {
  const { preferencia, definirPreferencia } = useTema()

  return (
    <Pagina titulo="Configurações">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-lg font-semibold">Tema</legend>
        {OPCOES.map((opcao) => (
          <label
            key={opcao.valor}
            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-slate-300 bg-white px-4 dark:border-slate-600 dark:bg-slate-800"
          >
            <input
              type="radio"
              name="tema"
              value={opcao.valor}
              checked={preferencia === opcao.valor}
              onChange={() => definirPreferencia(opcao.valor)}
              className="size-5"
            />
            {opcao.rotulo}
          </label>
        ))}
      </fieldset>
    </Pagina>
  )
}
