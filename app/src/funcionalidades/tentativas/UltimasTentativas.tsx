import { formatarHora } from '@/lib/datas'
import { useUltimasTentativas } from './useUltimasTentativas'

const CONFIANCAS: Record<string, string> = {
  certeza: 'certeza',
  duvida: 'dúvida',
  chute: 'chute',
}

/** As 5 tentativas mais recentes; vira parte do painel no E7. */
export function UltimasTentativas() {
  const { data, isPending, isError } = useUltimasTentativas()

  return (
    <section aria-labelledby="titulo-ultimas-tentativas" className="flex flex-col gap-3">
      <h2 id="titulo-ultimas-tentativas" className="text-xl font-semibold">
        Últimas tentativas
      </h2>
      {isPending ? (
        <p className="text-slate-700 dark:text-slate-300">Carregando…</p>
      ) : isError ? (
        <p role="alert" className="text-red-800 dark:text-red-300">
          Não foi possível carregar as tentativas.
        </p>
      ) : data.length === 0 ? (
        <p className="text-slate-700 dark:text-slate-300">Nenhuma questão resolvida ainda.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {data.map((tentativa) => (
            <li
              key={tentativa.id}
              data-tentativa-id={tentativa.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-slate-300 bg-white px-4 py-3 dark:border-slate-600 dark:bg-slate-800"
            >
              <span className="font-mono font-medium">{tentativa.extId}</span>
              <span
                className={`font-semibold ${
                  tentativa.acertou
                    ? 'text-green-800 dark:text-green-300'
                    : 'text-red-800 dark:text-red-300'
                }`}
              >
                {tentativa.acertou ? 'acertou' : 'errou'}
              </span>
              <span className="text-slate-700 dark:text-slate-300">
                {CONFIANCAS[tentativa.confianca] ?? tentativa.confianca}
              </span>
              <time
                dateTime={tentativa.criadaEm}
                className="ml-auto text-slate-700 dark:text-slate-300"
              >
                {formatarHora(tentativa.criadaEm)}
              </time>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
