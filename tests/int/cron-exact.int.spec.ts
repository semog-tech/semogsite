import { afterEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ query: vi.fn(), enviar: vi.fn(), retry: vi.fn() }))
vi.mock('@/lib/db', () => ({ query: mocks.query }))
vi.mock('@/lib/crm/send-lead', () => ({ enviarLeadAoCrm: mocks.enviar }))
vi.mock('@/lib/rdMarketing/fila', () => ({ agendarRetryMarketing: mocks.retry }))
const { GET } = await import('@/app/api/cron/push-crm-leads/route')
const { GET: legado } = await import('@/app/api/cron/push-exact-leads/route')
afterEach(() => {
  vi.unstubAllEnvs()
  vi.clearAllMocks()
})

describe('crons de envio ao CRM e Marketing aposentados', () => {
  it.each([
    GET,
    legado,
  ])('autentica e responde 410 sem consultar ou recuperar filas', async (handler) => {
    vi.stubEnv('CRON_SECRET', 'cron-teste')
    expect((await handler(new Request('https://site.invalid/cron'))).status).toBe(401)
    const response = await handler(
      new Request('https://site.invalid/cron', {
        headers: { authorization: 'Bearer cron-teste' },
      }),
    )
    expect(response.status).toBe(410)
    expect(mocks.query).not.toHaveBeenCalled()
    expect(mocks.enviar).not.toHaveBeenCalled()
    expect(mocks.retry).not.toHaveBeenCalled()
  })
})
