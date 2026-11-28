import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'
import type { Database } from '../src/lib/database.types'
import { USUARIO_SEED, entrar } from './ajudantes'

/** "Aparelho A": um cliente supabase-js no próprio teste, logado com o usuário do seed. */
async function aparelhoA() {
  const url = process.env.VITE_SUPABASE_URL
  const chave = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !chave) throw new Error('VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY ausentes')
  const cliente = createClient<Database>(url, chave, { auth: { persistSession: false } })
  const { error } = await cliente.auth.signInWithPassword({
    email: USUARIO_SEED.email,
    password: USUARIO_SEED.senha,
  })
  if (error) throw error
  return cliente
}

test('tentativa feita em outro aparelho aparece em até 10 s', async ({ browser }) => {
  // Aparelho B: um navegador logado na tela Início, com o Realtime assinado.
  const contextoB = await browser.newContext()
  const paginaB = await contextoB.newPage()
  await entrar(paginaB)
  await expect(paginaB.getByRole('region', { name: 'Últimas tentativas' })).toBeVisible()
  await expect(paginaB.locator('[data-sincronizacao="ativa"]')).toBeVisible()

  const clienteA = await aparelhoA()
  const { data: questao, error: erroQuestao } = await clienteA
    .from('questoes')
    .select('id')
    .eq('ext_id', 'exemplo-q01')
    .single()
  if (erroQuestao) throw erroQuestao

  // `acertou` é recalculado pelo banco a partir do gabarito; o valor enviado é ignorado.
  const { data: tentativa, error: erroTentativa } = await clienteA
    .from('tentativas')
    .insert({ questao_id: questao.id, resposta: 0, acertou: false, confianca: 'duvida' })
    .select('id')
    .single()
  if (erroTentativa) throw erroTentativa

  await expect(paginaB.locator(`[data-tentativa-id="${tentativa.id}"]`)).toBeVisible({
    timeout: 10_000,
  })

  await clienteA.auth.signOut({ scope: 'local' })
  await contextoB.close()
})
