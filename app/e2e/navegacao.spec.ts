import { expect, test, type Page } from '@playwright/test'
import { ehCelular, entrar } from './ajudantes'

// Sem service worker: o teste do tema bloqueia o JS para provar que o script inline basta.
test.use({ serviceWorkers: 'block' })

function navInferior(page: Page) {
  return page.getByRole('navigation', { name: 'Navegação inferior' })
}

function navLateral(page: Page) {
  return page.getByRole('navigation', { name: 'Navegação lateral' })
}

async function esperarTitulo(page: Page, titulo: string) {
  await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible()
  await expect(page).toHaveTitle(`${titulo} · Caderno`)
}

test('celular: barra inferior com 5 itens de 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await entrar(page)

  const itens = navInferior(page).getByRole('link')
  await expect(itens).toHaveText(['Início', 'Resolver', 'Erros', 'Importar', 'Mais'])
  for (const item of await itens.all()) {
    const caixa = await item.boundingBox()
    expect(caixa?.width ?? 0).toBeGreaterThanOrEqual(44)
    expect(caixa?.height ?? 0).toBeGreaterThanOrEqual(44)
  }
  await expect(navLateral(page)).toBeHidden()

  await navInferior(page).getByRole('link', { name: 'Mais' }).click()
  const principal = page.getByRole('main')
  await expect(principal.getByRole('link', { name: 'Anki' })).toBeVisible()
  await expect(principal.getByRole('link', { name: 'Configurações' })).toBeVisible()
  await expect(principal.getByRole('button', { name: 'Sair' })).toBeVisible()

  const transborda = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(transborda).toBe(false)
})

test('desktop: barra lateral com todos os itens', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await entrar(page)

  await expect(navLateral(page).getByRole('link')).toHaveText([
    'Início',
    'Resolver',
    'Erros',
    'Importar',
    'Anki',
    'Configurações',
  ])
  await expect(navLateral(page).getByRole('button', { name: 'Sair' })).toBeVisible()
  await expect(navInferior(page)).toBeHidden()
})

test('navega por todos os itens e vê cada título', async ({ page }) => {
  await entrar(page)

  if (ehCelular(page)) {
    for (const [item, titulo] of [
      ['Resolver', 'Resolver'],
      ['Erros', 'Meus erros'],
      ['Importar', 'Importar'],
      ['Mais', 'Mais'],
      ['Início', 'Início'],
    ]) {
      await navInferior(page).getByRole('link', { name: item }).click()
      await esperarTitulo(page, titulo)
    }
    for (const item of ['Anki', 'Configurações']) {
      await navInferior(page).getByRole('link', { name: 'Mais' }).click()
      await page.getByRole('main').getByRole('link', { name: item }).click()
      await esperarTitulo(page, item)
    }
  } else {
    for (const [item, titulo] of [
      ['Resolver', 'Resolver'],
      ['Erros', 'Meus erros'],
      ['Importar', 'Importar'],
      ['Anki', 'Anki'],
      ['Configurações', 'Configurações'],
      ['Início', 'Início'],
    ]) {
      await navLateral(page).getByRole('link', { name: item }).click()
      await esperarTitulo(page, titulo)
    }
  }
})

test('indicador reage à perda e à volta da conexão', async ({ page, context }) => {
  await entrar(page)
  const cabecalho = page.getByRole('banner')
  await expect(cabecalho.getByText('online')).toBeVisible()

  await context.setOffline(true)
  await expect(cabecalho.getByText('sem conexão')).toBeVisible()
  await expect(page.getByRole('status')).toHaveText(
    'Sem conexão. Nada será salvo até a conexão voltar.',
  )

  await context.setOffline(false)
  await expect(cabecalho.getByText('online')).toBeVisible()
  await expect(page.getByRole('status')).toHaveCount(0)
})

test('tema escolhido persiste ao recarregar', async ({ page }) => {
  await entrar(page)
  const html = page.locator('html')
  await expect(html).not.toHaveClass(/dark/)

  await page.getByRole('button', { name: 'Usar tema escuro' }).click()
  await expect(html).toHaveClass(/dark/)

  // Sem o JS do app, só o script inline do index.html pode aplicar o tema: se a classe
  // está lá, ela vale desde o primeiro paint.
  await page.route('**/*.js', (rota) => rota.abort())
  await page.reload()
  await expect(html).toHaveClass(/dark/)
  await expect(page.getByRole('banner')).toHaveCount(0)

  await page.unroute('**/*.js')
  await page.reload()
  await expect(html).toHaveClass(/dark/)
  await expect(page.getByRole('button', { name: 'Usar tema claro' })).toBeVisible()
})

test('navegação completa por teclado com foco visível', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await entrar(page)

  const contornos = new Map<string, string>()
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab')
    const focado = await page.evaluate(() => {
      const elemento = document.activeElement as HTMLElement | null
      if (!elemento || elemento === document.body) return null
      return {
        nome: elemento.getAttribute('aria-label') ?? elemento.textContent?.trim() ?? '',
        contorno: getComputedStyle(elemento).outlineStyle,
      }
    })
    if (focado) contornos.set(focado.nome, focado.contorno)
  }

  for (const nome of [
    'Início',
    'Resolver',
    'Erros',
    'Importar',
    'Anki',
    'Configurações',
    'Sair',
    'Usar tema escuro',
  ]) {
    expect(contornos.get(nome), `"${nome}" recebe foco pelo Tab`).toBeDefined()
    expect(contornos.get(nome), `"${nome}" mostra contorno de foco`).not.toBe('none')
  }

  await navLateral(page).getByRole('link', { name: 'Erros' }).focus()
  await page.keyboard.press('Enter')
  await esperarTitulo(page, 'Meus erros')
  await expect(page).toHaveURL(/\/erros$/)
})
