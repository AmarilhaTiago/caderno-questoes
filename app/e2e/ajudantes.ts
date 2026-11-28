import { expect, type Page } from '@playwright/test'

/** Usuário criado pelo `supabase/seed.sql`. */
export const USUARIO_SEED = { email: 'tiago@caderno.local', senha: 'senha-local-123' }

/** Entra pela tela de login com o usuário do seed e espera o app abrir. */
export async function entrar(page: Page) {
  await page.goto('/entrar')
  await page.getByLabel('E-mail').fill(USUARIO_SEED.email)
  await page.getByLabel('Senha').fill(USUARIO_SEED.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible()
}
