import { diasAteAProva } from './lib/datas'

export function App() {
  const dias = diasAteAProva(new Date())

  return (
    <main className="min-h-dvh bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <div className="mx-auto flex max-w-xl flex-col gap-4">
        <h1 className="text-2xl font-bold">Caderno de Questões</h1>
        <p className="text-lg">
          Faltam <strong>{dias}</strong> dias para a prova da UFMS.
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Esqueleto do app. As funcionalidades chegam card a card (veja docs/backlog).
        </p>
      </div>
    </main>
  )
}
