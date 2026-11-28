import { isAuthRetryableFetchError } from '@supabase/supabase-js'

export const MENSAGEM_CREDENCIAIS_INVALIDAS = 'E-mail ou senha incorretos.'
export const MENSAGEM_SEM_SERVIDOR =
  'Não foi possível falar com o servidor. Verifique a conexão e tente de novo.'
export const MENSAGEM_GENERICA = 'Não foi possível entrar. Tente de novo.'

/** Traduz o erro do Supabase Auth numa mensagem curta em português, sem detalhes técnicos. */
export function mensagemDeErroDeLogin(erro: unknown): string {
  if (typeof erro === 'object' && erro !== null) {
    const { code, message } = erro as { code?: unknown; message?: unknown }
    if (code === 'invalid_credentials' || message === 'Invalid login credentials') {
      return MENSAGEM_CREDENCIAIS_INVALIDAS
    }
  }
  if (isAuthRetryableFetchError(erro) || erro instanceof TypeError) return MENSAGEM_SEM_SERVIDOR
  return MENSAGEM_GENERICA
}
