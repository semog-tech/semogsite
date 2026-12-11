import { describe, expect, it, vi } from 'vitest'
import { servirLogoEmail } from '@/lib/cloudflareAssets'

describe('logo de e-mail no Worker', () => {
  it.each([
    '@',
    '%40',
  ])('serve a grafia %s pelo binding, preservando HEAD e query', async (arroba) => {
    const assets = {
      fetch: vi.fn(async (request: Request) => {
        expect(request.url).toBe('https://www.semog.com.br/email/semog-logo-claro%402x.png?v=1')
        expect(request.method).toBe('HEAD')
        return new Response(null, { headers: { 'cache-control': 'public, max-age=86400' } })
      }),
    }
    const response = await servirLogoEmail(
      new Request(`https://www.semog.com.br/email/semog-logo-claro${arroba}2x.png?v=1`, {
        method: 'HEAD',
      }),
      assets,
    )
    expect(response?.status).toBe(200)
    expect(response?.headers.get('location')).toBeNull()
    expect(response?.headers.get('cache-control')).toContain('86400')
  })

  it('deixa outros caminhos e métodos com o handler Next', () => {
    const assets = { fetch: vi.fn() }
    for (const request of [
      new Request('https://www.semog.com.br/email/semog-logo-azul.png'),
      new Request('https://www.semog.com.br/email/semog-logo-claro@2x.png/extra'),
      new Request('https://www.semog.com.br/email/semog-logo-claro@2x.png', { method: 'POST' }),
    ]) {
      expect(servirLogoEmail(request, assets)).toBeUndefined()
    }
    expect(assets.fetch).not.toHaveBeenCalled()
  })
})
