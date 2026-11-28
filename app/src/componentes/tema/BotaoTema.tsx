import { useTema } from './useTema'

/** Alterna entre claro e escuro, gravando a escolha explícita no aparelho. */
export function BotaoTema() {
  const { tema, definirPreferencia } = useTema()
  const proximo = tema === 'escuro' ? 'claro' : 'escuro'

  return (
    <button
      type="button"
      onClick={() => definirPreferencia(proximo)}
      aria-label={proximo === 'escuro' ? 'Usar tema escuro' : 'Usar tema claro'}
      title={proximo === 'escuro' ? 'Usar tema escuro' : 'Usar tema claro'}
      className="flex size-11 items-center justify-center rounded-lg text-xl hover:bg-slate-200 dark:hover:bg-slate-700"
    >
      <span aria-hidden="true">{tema === 'escuro' ? '☀' : '☾'}</span>
    </button>
  )
}
