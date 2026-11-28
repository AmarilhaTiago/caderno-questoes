import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { TelaCarregando } from '@/componentes/TelaCarregando'
import { useTituloDaPagina } from '@/componentes/useTituloDaPagina'
import type { EstadoRedirecionamento } from './RotaProtegida'
import { useSessao } from './useSessao'

const classeCampo =
  'min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-base text-slate-900 dark:border-slate-500 dark:bg-slate-800 dark:text-slate-100'

export function TelaEntrar() {
  const { sessao, carregando, entrar } = useSessao()
  const local = useLocation()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  useTituloDaPagina('Entrar')

  if (carregando) return <TelaCarregando />
  if (sessao) {
    const de = (local.state as EstadoRedirecionamento | null)?.de
    const destino = de ? `${de.pathname}${de.search ?? ''}${de.hash ?? ''}` : '/'
    return <Navigate to={destino} replace />
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErro(null)
    setEnviando(true)
    const mensagem = await entrar(email.trim(), senha)
    setEnviando(false)
    if (mensagem) setErro(mensagem)
  }

  return (
    <main className="flex min-h-dvh items-start justify-center bg-slate-50 px-4 py-12 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-2xl font-bold">Caderno de Questões</h1>
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="font-medium">
              E-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={classeCampo}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="senha" className="font-medium">
              Senha
            </label>
            <input
              id="senha"
              name="senha"
              type="password"
              autoComplete="current-password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className={classeCampo}
            />
          </div>
          {erro && (
            <p
              role="alert"
              className="rounded-lg border border-red-700 bg-red-50 px-3 py-2 text-red-800 dark:border-red-400 dark:bg-red-950 dark:text-red-200"
            >
              {erro}
            </p>
          )}
          <button
            type="submit"
            disabled={enviando}
            className="min-h-11 rounded-lg bg-blue-800 px-4 py-2 text-base font-semibold text-white hover:bg-blue-900 disabled:opacity-70 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
      </div>
    </main>
  )
}
