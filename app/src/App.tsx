import { Route, Routes } from 'react-router'
import { RotaProtegida } from './funcionalidades/auth/RotaProtegida'
import { TelaEntrar } from './funcionalidades/auth/TelaEntrar'
import { useSessao } from './funcionalidades/auth/useSessao'
import { diasAteAProva } from './lib/datas'

function TelaInicial() {
  const { sair } = useSessao()
  const dias = diasAteAProva(new Date())

  return (
    <main className="min-h-dvh bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <div className="mx-auto flex max-w-xl flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Caderno de Questões</h1>
          <button
            type="button"
            onClick={() => void sair()}
            className="min-h-11 rounded-lg border border-slate-400 px-4 py-2 font-medium dark:border-slate-500"
          >
            Sair
          </button>
        </div>
        <p className="text-lg">
          Faltam <strong>{dias}</strong> dias para a prova da UFMS.
        </p>
      </div>
    </main>
  )
}

export function App() {
  return (
    <Routes>
      <Route path="/entrar" element={<TelaEntrar />} />
      <Route element={<RotaProtegida />}>
        <Route path="*" element={<TelaInicial />} />
      </Route>
    </Routes>
  )
}
