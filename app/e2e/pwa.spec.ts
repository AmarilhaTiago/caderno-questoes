import { expect, test } from '@playwright/test'

test('o manifesto do PWA está publicado', async ({ request }) => {
  const resposta = await request.get('/manifest.webmanifest')
  expect(resposta.ok()).toBe(true)
  const manifesto = await resposta.json()
  expect(manifesto.short_name).toBe('Caderno')
})
