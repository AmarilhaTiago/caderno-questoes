import { expect, test } from '@playwright/test'
import { USUARIO_SEED, entrar } from './ajudantes'

test('entra com e-mail e senha e vê a tela inicial', async ({ page }) => {
  await entrar(page)
  await expect(page.getByRole('heading', { name: 'Caderno de Questões' })).toBeVisible()
  await expect(page.getByText(/dias para a prova da UFMS/)).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
})

test('senha errada mostra mensagem e não entra', async ({ page }) => {
  await page.goto('/entrar')
  await page.getByLabel('E-mail').fill(USUARIO_SEED.email)
  await page.getByLabel('Senha').fill('errada-123')
  await page.getByRole('button', { name: 'Entrar' }).click()

  await expect(page.getByRole('alert')).toHaveText('E-mail ou senha incorretos.')
  await expect(page).toHaveURL(/\/entrar$/)
  await expect(page.getByRole('button', { name: 'Sair' })).toHaveCount(0)
})

test('continua logado depois de recarregar', async ({ page }) => {
  await entrar(page)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible()
  await expect(page).toHaveURL(/\/$/)
})

test('sem login a tela inicial redireciona para /entrar', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/entrar$/)
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible()
})

test('sair encerra a sessão', async ({ page }) => {
  await entrar(page)
  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page).toHaveURL(/\/entrar$/)

  await page.reload()
  await expect(page).toHaveURL(/\/entrar$/)
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible()
})

test('entra usando só o teclado', async ({ page }) => {
  await page.goto('/entrar')
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible()

  await page.keyboard.press('Tab')
  await expect(page.getByLabel('E-mail')).toBeFocused()
  await page.keyboard.type(USUARIO_SEED.email)
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Senha')).toBeFocused()
  await page.keyboard.type(USUARIO_SEED.senha)
  await page.keyboard.press('Enter')

  await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible()
})

test('alvos de 44 px e sem rolagem horizontal em 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.goto('/entrar')

  for (const alvo of [
    page.getByLabel('E-mail'),
    page.getByLabel('Senha'),
    page.getByRole('button', { name: 'Entrar' }),
  ]) {
    const caixa = await alvo.boundingBox()
    expect(caixa?.height ?? 0).toBeGreaterThanOrEqual(44)
  }

  const transborda = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(transborda).toBe(false)
})
