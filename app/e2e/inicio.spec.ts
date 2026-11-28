import { expect, test } from '@playwright/test'

test('a tela inicial abre e mostra a contagem regressiva', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Caderno de Questões' })).toBeVisible()
  await expect(page.getByText(/dias para a prova da UFMS/)).toBeVisible()
})

test('o manifesto do PWA está publicado', async ({ request }) => {
  const resposta = await request.get('/manifest.webmanifest')
  expect(resposta.ok()).toBe(true)
  const manifesto = await resposta.json()
  expect(manifesto.short_name).toBe('Caderno')
})
