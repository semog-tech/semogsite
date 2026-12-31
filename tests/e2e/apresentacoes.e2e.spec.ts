import { expect, test } from '@playwright/test'

const base = process.env.PRESENTATIONS_BASE_URL || 'http://localhost:3000'

test.beforeEach(async ({ context }) => {
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url())
    return ['localhost', '127.0.0.1'].includes(url.hostname) || url.protocol === 'data:'
      ? route.continue()
      : route.abort()
  })
})

for (const publico of ['condominios', 'construtoras']) {
  test(`${publico}: HTML funciona sem JavaScript e oferece navegação e PDF corretos`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    try {
      const response = await page.goto(`${base}/para-${publico}`)
      expect(response?.status()).toBe(200)
      await expect(page.locator('body')).toHaveAttribute('data-publico', publico)
      await expect(page.locator(`main > [data-percurso="${publico}"]`)).toBeVisible()
      await expect(page.locator('main > [data-percurso]:not([hidden])')).toHaveCount(1)
      await expect(page.locator(`#${publico} .publico a[href="/para-${publico}"]`)).toBeVisible()
      await expect(page.locator(`#${publico} .capa a[download]`)).toHaveAttribute(
        'href',
        `/apresentacoes-comerciais/semog-${publico}.pdf`,
      )
      await expect(page.locator('.nav a[href="/solucoes"]:visible')).toBeVisible()
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://www.semog.com.br/para-${publico}`,
      )
      await expect(page.locator(`#${publico} .capa a[download]`)).toHaveText(
        'Baixar apresentação em PDF',
      )
      expect(await page.locator('meta[name="robots"]').count()).toBe(0)
    } finally {
      await context.close()
    }
  })
}

test('capítulos de ambos os públicos sobrevivem à recarga, troca, voltar e avançar', async ({
  page,
}) => {
  await page.goto(`${base}/para-construtoras`)
  await expect(page.locator('body')).toHaveAttribute('data-publico', 'construtoras')
  for (const chapter of ['k-valor', 'k-linha', 'k-papeis']) {
    await page.goto(`${base}/para-construtoras#${chapter}`)
    await expect(page.locator('body')).toHaveAttribute('data-publico', 'construtoras')
    await expect(page.locator(`#${chapter}`)).toBeInViewport()
    await page.reload()
    await expect(page.locator('body')).toHaveAttribute('data-publico', 'construtoras')
  }
  await page.locator('[data-publico-btn="condominios"]:visible').click()
  await expect(page).toHaveURL(/\/para-condominios(?:#.*)?$/)
  await expect(page.locator('body')).toHaveAttribute('data-publico', 'condominios')
  await page.goBack()
  await expect(page.locator('body')).toHaveAttribute('data-publico', 'construtoras')
  await page.goForward()
  await expect(page.locator('body')).toHaveAttribute('data-publico', 'condominios')
  await page.goto(`${base}/para-condominios#c-demanda`)
  await expect(page.locator('#c-demanda')).toBeInViewport()
})

test('assets, PDF e CSP são servidos na rota pública sem terceiros', async ({ page, request }) => {
  const violations: string[] = []
  page.on('console', (message) => {
    if (/Content Security Policy|violates.*directive/i.test(message.text())) {
      violations.push(message.text())
    }
  })
  const response = await page.goto(`${base}/para-construtoras`)
  expect(response?.headers()['content-security-policy']).toContain("script-src 'self'")
  await expect(page.locator('html')).not.toHaveClass(/sem-js/)
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.fonts.check('500 32px "Clash Display"'))).toBe(true)
  expect(violations).toEqual([])
  for (const publico of ['condominios', 'construtoras']) {
    const pdf = `${base}/apresentacoes-comerciais/semog-${publico}.pdf`
    const head = await request.head(pdf)
    expect(head.status()).toBe(200)
    expect(head.headers()['content-type']).toContain('application/pdf')
    const get = await request.get(pdf)
    expect((await get.body()).subarray(0, 5).toString()).toBe('%PDF-')
  }
})

test('mobile mantém página dentro da viewport e pausa os desenhos', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${base}/para-construtoras`)
  await page.locator('#k-linha [data-pausa]').click()
  await page.waitForTimeout(450)
  await expect(page.locator('html')).toHaveClass(/pausado/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await expect(page.locator('#construtoras .capa a[download]')).toHaveText(
    'Baixar apresentação em PDF',
  )
  await page.locator('[data-publico-btn="condominios"]:visible').click()
  await expect(page.locator('#condominios .capa a[download]')).toHaveAttribute(
    'href',
    '/apresentacoes-comerciais/semog-condominios.pdf',
  )
  await page.locator('[data-publico-btn="construtoras"]:visible').click()
  await page.locator('#k-comeco').scrollIntoViewIfNeeded()
  await expect(page.locator('#k-comeco a[href="/incorporadoras#proposta"]')).toBeVisible()
})

test('no celular, o menu abre, leva ao site e fecha com Esc', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${base}/para-condominios`)
  const menu = page.locator('#menu-mobile')
  await expect(menu).toBeHidden()
  await page.locator('[aria-controls="menu-mobile"]').click()
  await expect(menu.locator('a[href="/solucoes"]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
})

test('setas percorrem as etapas da cena', async ({ page }) => {
  await page.goto(`${base}/para-condominios#c-demanda`)
  const cena = page.locator('#c-demanda')
  await expect(cena.locator('.passo-conta')).toHaveText('1 de 6')
  await expect(cena.getByRole('button', { name: 'Etapa anterior' })).toBeDisabled()
  await cena.getByRole('button', { name: 'Próxima etapa' }).click()
  await expect(cena.locator('.passo-conta')).toHaveText('2 de 6')
  await cena.getByRole('button', { name: 'Etapa anterior' }).click()
  await expect(cena.locator('.passo-conta')).toHaveText('1 de 6')
})

test('sitemap preserva páginas existentes e inclui as duas URLs canônicas', async ({ request }) => {
  const sitemap = await request.get(`${base}/sitemap.xml`)
  expect(sitemap.status()).toBe(200)
  const xml = await sitemap.text()
  for (const path of ['para-condominios', 'para-construtoras', 'proposta']) {
    expect(xml).toContain(`https://www.semog.com.br/${path}`)
  }
  expect(xml).not.toContain('/apresentacoes-comerciais/')
})

test('breakpoint 1279px e redução de movimento preservam navegação e conteúdo', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1279, height: 900 })
  await page.goto(`${base}/para-construtoras`)
  await expect(page.locator('.nav a[href="/solucoes"]:visible')).toBeVisible()
  await page.locator('[data-publico-btn="condominios"]:visible').focus()
  await expect(page.locator('[data-publico-btn="condominios"]:visible')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('body')).toHaveAttribute('data-publico', 'condominios')
  await page.locator('#c-demanda').scrollIntoViewIfNeeded()
  await page.waitForTimeout(450)
  const animations = await page
    .locator('#c-demanda svg .pulso')
    .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).animationName))
  expect(animations.length).toBeGreaterThan(0)
  expect(animations.every((name) => name === 'none')).toBe(true)
})
