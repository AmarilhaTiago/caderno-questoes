import { criarClienteSupabase } from './supabase'

describe('criarClienteSupabase', () => {
  it('falha cedo com mensagem útil quando faltam as variáveis', () => {
    const mensagem = 'Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY em app/.env.local'
    expect(() => criarClienteSupabase({ url: undefined, chave: 'x' })).toThrow(mensagem)
    expect(() => criarClienteSupabase({ url: 'http://127.0.0.1:54321', chave: '' })).toThrow(
      mensagem,
    )
  })

  it('cria o cliente com sessão persistente', () => {
    const cliente = criarClienteSupabase({
      url: 'http://127.0.0.1:54321',
      chave: 'sb_publishable_x',
    })
    expect(cliente.auth).toBeDefined()
  })
})
