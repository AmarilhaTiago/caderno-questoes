import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js'
import { mensagemDeErroDeLogin } from './mensagensDeErro'

describe('mensagemDeErroDeLogin', () => {
  it('traduz credenciais inválidas', () => {
    const erro = new AuthApiError('Invalid login credentials', 400, 'invalid_credentials')
    expect(mensagemDeErroDeLogin(erro)).toBe('E-mail ou senha incorretos.')
    expect(mensagemDeErroDeLogin({ message: 'Invalid login credentials' })).toBe(
      'E-mail ou senha incorretos.',
    )
  })

  it('traduz erro de rede', () => {
    const esperado = 'Não foi possível falar com o servidor. Verifique a conexão e tente de novo.'
    expect(mensagemDeErroDeLogin(new AuthRetryableFetchError('Failed to fetch', 0))).toBe(esperado)
    expect(mensagemDeErroDeLogin(new TypeError('Failed to fetch'))).toBe(esperado)
  })

  it('usa mensagem genérica para o resto', () => {
    const esperado = 'Não foi possível entrar. Tente de novo.'
    expect(mensagemDeErroDeLogin(new AuthApiError('Email not confirmed', 400, 'x'))).toBe(esperado)
    expect(mensagemDeErroDeLogin('qualquer coisa')).toBe(esperado)
    expect(mensagemDeErroDeLogin(undefined)).toBe(esperado)
  })
})
