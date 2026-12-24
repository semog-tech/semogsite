// @vitest-environment node
import { generateKeyPairSync } from 'node:crypto'
import { afterEach, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
vi.mock('@/lib/db', () => ({
  query: async (sql: string) => ({
    rows: sql.includes('from cms.leads')
      ? [{ id: '42', created_at: new Date(), gclid: 'teste' }]
      : [],
    rowCount: 1,
  }),
}))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

it('OAuth usa o fetch do Worker, que já entrega o JSON descomprimido', async () => {
  const bloqueado = vi
    .spyOn((await import('node:https')).default, 'request')
    .mockImplementation(() => {
      throw new Error('Rede bloqueada')
    })
  expect(() => bloqueado('https://blocked.invalid', {})).toThrow('Rede bloqueada')
  bloqueado.mockClear()
  const chamadas: string[] = []
  vi.stubGlobal('fetch', async (url: URL | string) => {
    chamadas.push(String(url))
    if (String(url) === 'https://oauth2.googleapis.com/token') {
      return Response.json(
        { access_token: 'teste', expires_in: 3600, token_type: 'Bearer' },
        { headers: { 'content-encoding': 'gzip' } },
      )
    }
    return Response.json({ requestId: 'recibo' })
  })
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  vi.stubEnv(
    'GOOGLE_SA_JSON',
    JSON.stringify({
      client_email: 'teste@example.invalid',
      private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    }),
  )
  vi.stubEnv('CRON_SECRET', 'teste')
  vi.stubEnv('GOOGLE_ADS_LOGIN_CUSTOMER_ID', '1')
  vi.stubEnv('GOOGLE_ADS_CUSTOMER_ID', '2')
  vi.stubEnv('GOOGLE_ADS_CONVERSION_ACTION_ID', '3')
  vi.stubEnv('GOOGLE_ADS_IMPERSONATED_EMAIL', 'usuario@example.invalid')
  const { GET } = await import('@/app/api/cron/upload-ads-conversions/route')
  const resposta = await GET(
    new Request('https://cron.invalid', {
      headers: { authorization: 'Bearer teste' },
    }),
  )
  expect(bloqueado).not.toHaveBeenCalled()
  expect(chamadas).toEqual([
    'https://oauth2.googleapis.com/token',
    'https://datamanager.googleapis.com/v1/events:ingest',
  ])
  expect(resposta.status).toBe(200)
})
