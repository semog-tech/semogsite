import { afterEach, describe, expect, it, vi } from 'vitest'

const { init } = vi.hoisted(() => ({ init: vi.fn() }))
vi.mock('@sentry/nextjs', () => ({ init }))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
  init.mockClear()
})

describe('ambiente Sentry', () => {
  it.each(['', '   '])('usa NODE_ENV no navegador quando ambiente é %j', async (ambiente) => {
    vi.stubEnv('NEXT_PUBLIC_SENTRY_ENVIRONMENT', ambiente)
    vi.stubEnv('NODE_ENV', 'production')
    const { OPCOES_DO_SENTRY_NO_NAVEGADOR } = await import('@/lib/sentryOpcoesCliente')
    expect(OPCOES_DO_SENTRY_NO_NAVEGADOR.environment).toBe('production')
  })

  it.each(['server', 'edge'])('usa fallback não vazio no runtime %s', async (runtime) => {
    vi.stubEnv('SENTRY_ENVIRONMENT', '   ')
    vi.stubEnv('VERCEL_ENV', '')
    vi.stubEnv('NODE_ENV', 'production')
    if (runtime === 'server') await import('@/sentry.server.config')
    else await import('@/sentry.edge.config')
    expect(init).toHaveBeenCalledWith(expect.objectContaining({ environment: 'production' }))
  })

  it('preserva o ambiente explícito de homologação', async () => {
    vi.stubEnv('NEXT_PUBLIC_SENTRY_ENVIRONMENT', 'preview')
    const { OPCOES_DO_SENTRY_NO_NAVEGADOR } = await import('@/lib/sentryOpcoesCliente')
    expect(OPCOES_DO_SENTRY_NO_NAVEGADOR.environment).toBe('preview')
  })
})
