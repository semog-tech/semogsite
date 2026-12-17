import { afterEach, describe, expect, it, vi } from 'vitest'
import { executarCron } from '@/lib/cloudflareCron'

vi.mock('server-only', () => ({}))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.doUnmock('@opennextjs/cloudflare')
  vi.doUnmock('next/headers')
  vi.resetModules()
})

describe('crons Cloudflare', () => {
  it('preview não chama rotas; ativação sem segredo falha fechado', async () => {
    const fetchNext = vi.fn()
    await executarCron('0 6 * * *', {}, fetchNext)
    expect(fetchNext).not.toHaveBeenCalled()
    await expect(executarCron('0 6 * * *', { CRONS_ATIVOS: 'true' }, fetchNext)).rejects.toThrow(
      'CRON_SECRET',
    )
    expect(fetchNext).not.toHaveBeenCalled()
  })

  it.each([
    ['0 */6 * * *', '/api/cron/upload-ads-conversions'],
    ['0 6 * * *', '/api/cron/upload-ads-conversions'],
  ])('despacha %s para a rota autenticada', async (cron, rota) => {
    const fetchNext = vi.fn(async (request: Request) => {
      expect(new URL(request.url).pathname).toBe(rota)
      expect(request.headers.get('authorization')).toBe('Bearer interno')
      return Response.json({
        ok: true,
        leads: { ok: true },
        whatsapp: { ok: true },
        rd: { proposta_enviada: { ok: true }, ganho: { ok: true } },
      })
    })
    await executarCron(cron, { CRONS_ATIVOS: 'true', CRON_SECRET: 'interno' }, fetchNext)
    expect(fetchNext).toHaveBeenCalledOnce()
  })

  it('propaga erro HTTP e falha de rede para o agendador registrar falha', async () => {
    const env = { CRONS_ATIVOS: 'true', CRON_SECRET: 'interno' }
    await expect(
      executarCron('0 6 * * *', env, async () => new Response('erro', { status: 502 })),
    ).rejects.toThrow('HTTP 502')
    await expect(
      executarCron('0 6 * * *', env, async () => {
        throw new Error('rede')
      }),
    ).rejects.toThrow('rede')
  })

  it('não executa o cron horário de retry RD aposentado', async () => {
    const fetchNext = vi.fn()
    await expect(
      executarCron('15 * * * *', { CRONS_ATIVOS: 'true', CRON_SECRET: 'interno' }, fetchNext),
    ).rejects.toThrow('Cron desconhecido')
    expect(fetchNext).not.toHaveBeenCalled()
  })

  it('recusa sucesso global sem confirmação individual', async () => {
    await expect(
      executarCron('0 */6 * * *', { CRONS_ATIVOS: 'true', CRON_SECRET: 'interno' }, async () =>
        Response.json({ ok: true, leads: { ok: false } }),
      ),
    ).rejects.toThrow('leads')
  })
  it('registra falha do lote Ads mesmo quando a rota devolve HTTP 200', async () => {
    await expect(
      executarCron('0 6 * * *', { CRONS_ATIVOS: 'true', CRON_SECRET: 'interno' }, async () =>
        Response.json({ ok: false, leads: { ok: false, status: 503 } }),
      ),
    ).rejects.toThrow('não confirmou o processamento')
  })
})

describe('isolamento do Worker', () => {
  it('não retorna ao proxy da VPS quando falta Hyperdrive, mesmo com DATABASE_URI', async () => {
    vi.stubEnv('CLOUDFLARE_WORKERS', 'true')
    vi.stubEnv('DATABASE_URI', 'postgres://cms_user:x@192.0.2.1/postgres')
    vi.doMock('@opennextjs/cloudflare', () => ({ getCloudflareContext: () => ({ env: {} }) }))
    const { getPool } = await import('@/lib/db')
    expect(() => getPool()).toThrow('HYPERDRIVE não configurado')
  })

  it('não usa OIDC/KMS Vercel mesmo com a flag legada copiada por engano', async () => {
    vi.stubEnv('CLOUDFLARE_WORKERS', 'true')
    vi.stubEnv('SITE_API_ATIVO', 'true')
    const { siteApiAtivo } = await import('@/lib/siteApi')
    expect(siteApiAtivo()).toBe(false)
  })

  it('ignora X-Forwarded-For forjado e não faz fallback se faltar CF-Connecting-IP', async () => {
    vi.stubEnv('CLOUDFLARE_WORKERS', 'true')
    const headers = new Headers({
      'x-forwarded-for': '198.51.100.123',
      'cf-connecting-ip': '192.0.2.10',
    })
    vi.doMock('next/headers', () => ({ headers: async () => headers }))
    const { clienteIp } = await import('@/lib/clienteIp')
    expect(await clienteIp()).toBe('192.0.2.10')
    headers.delete('cf-connecting-ip')
    expect(await clienteIp()).toBeUndefined()
  })

  it('cria pools distintos sem reuso de socket e usa a origem do Hyperdrive', async () => {
    vi.stubEnv('CLOUDFLARE_WORKERS', 'true')
    vi.doMock('@opennextjs/cloudflare', () => ({
      getCloudflareContext: () => ({
        env: { HYPERDRIVE: { connectionString: 'postgres://cms_user:x@127.0.0.1/postgres' } },
      }),
    }))
    const { getPool } = await import('@/lib/db')
    const primeiro = getPool()
    const segundo = getPool()
    expect(segundo).not.toBe(primeiro)
    expect(primeiro.options.maxUses).toBe(1)
    expect(primeiro.options.connectionString).toBe('postgres://cms_user:x@127.0.0.1/postgres')
    expect(primeiro.options.ssl).toBeUndefined()
    await Promise.all([primeiro.end(), segundo.end()])
  })
})
