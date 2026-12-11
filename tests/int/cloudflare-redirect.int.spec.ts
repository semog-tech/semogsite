import { describe, expect, it } from 'vitest'
import { redirecionarApex } from '@/lib/cloudflareRedirect'

describe('domínio principal no Worker', () => {
  it('preserva caminho e atribuição de anúncio no redirect permanente para www', () => {
    const response = redirecionarApex(
      new Request('https://semog.com.br/proposta?gclid=sintetico&utm_source=teste'),
    )
    expect(response?.status).toBe(308)
    expect(response?.headers.get('location')).toBe(
      'https://www.semog.com.br/proposta?gclid=sintetico&utm_source=teste',
    )
  })
  it.each([
    'www.semog.com.br',
    'semogsite-preview.semog-ops.workers.dev',
  ])('não cria redirect nem loop em %s', (host) =>
    expect(redirecionarApex(new Request(`https://${host}/proposta`))).toBeUndefined())
})
