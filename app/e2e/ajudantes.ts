import { expect, type Page } from '@playwright/test'

/** Usuário criado pelo `supabase/seed.sql`. */
export const USUARIO_SEED = { email: 'tiago@caderno.local', senha: 'senha-local-123' }

/** Largura a partir da qual a barra lateral substitui a inferior. */
export const LARGURA_PC = 1024

export function ehCelular(page: Page) {
  return (page.viewportSize()?.width ?? 0) < LARGURA_PC
}

/** Entra pela tela de login com o usuário do seed e espera o app abrir. */
export async function entrar(page: Page) {
  await page.goto('/entrar')
  await page.getByLabel('E-mail').fill(USUARIO_SEED.email)
  await page.getByLabel('Senha').fill(USUARIO_SEED.senha)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('banner')).toBeVisible()
}

/** Sai do app: no PC pela barra lateral, no celular pela tela Mais. */
export async function sair(page: Page) {
  if (ehCelular(page)) {
    await page.getByRole('navigation', { name: 'Navegação inferior' }).getByText('Mais').click()
    await page.getByRole('main').getByRole('button', { name: 'Sair' }).click()
  } else {
    await page
      .getByRole('navigation', { name: 'Navegação lateral' })
      .getByRole('button', { name: 'Sair' })
      .click()
  }
}
