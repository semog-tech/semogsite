import { expect, test } from '@playwright/test'

test.describe('Home redesenhada', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/')
  })

  test('a abertura leva ao formulário e ao Semog One da própria página', async ({ page }) => {
    for (const [nome, id] of [
      ['Solicitar proposta', 'proposta'],
      ['Conhecer o Semog One', 'semog-one'],
    ]) {
      await expect(page.locator(`main a[href="#${id}"]`, { hasText: nome })).toBeVisible()
      await expect(page.locator(`#${id}`)).toHaveCount(1)
    }
  })

  test('o reconhecimento e as quatro Unidades aparecem', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: /lugar entre mais de 3.mil administradoras/ }),
    ).toBeVisible()
    await expect(page.locator('main a.city-panel')).toHaveCount(4)
  })

  test('os pilares estão em colunas', async ({ page }) => {
    await expect(page.locator('.pillars-columns')).toHaveCount(1)
    await expect(page.locator('.pillar-row')).toHaveCount(0)
  })

  test('tem uma seção do aplicativo com nota e selos das lojas', async ({ page }) => {
    await expect(page.locator('.app-rating')).toBeVisible()
    await expect(page.getByRole('link', { name: /app store/i }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /google play/i }).first()).toBeVisible()
  })

  test('a página termina no formulário de proposta', async ({ page }) => {
    await expect(page.locator('#proposta form')).toHaveCount(1)
    await expect(
      page.locator('#proposta').getByRole('button', { name: /quero minha proposta/i }),
    ).toBeVisible()
  })

  test('a página não rola na horizontal em 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.reload()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
    expect(overflow).toBe(false)
  })
})
