import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  query: vi.fn(),
  mail: vi.fn(),
  crm: vi.fn(),
  marketing: vi.fn(),
  after: vi.fn(),
}))
vi.mock('server-only', () => ({}))
vi.mock('@/lib/db', () => ({ query: mocks.query }))
vi.mock('@/lib/sendgrid', () => ({ sendMail: mocks.mail }))
vi.mock('@/lib/crm/send-lead', () => ({ enviarLeadAoCrm: mocks.crm, relatarErroCrm: vi.fn() }))
vi.mock('@/lib/rdMarketing/fila', () => ({ agendarConversaoMarketing: mocks.marketing }))
vi.mock('@/lib/turnstile', () => ({ verifyTurnstile: async () => true }))
vi.mock('@/lib/propostaDuplicada', () => ({ propostaRecenteDoMesmoPedido: async () => null }))
vi.mock('next/headers', () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined }),
}))
vi.mock('next/server', () => ({ after: mocks.after }))
const { submitForm, submitPropostaRapida } = await import('@/app/(frontend)/_actions/submit-form')

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubEnv('RD_MARKETING_API_KEY', 'credencial-antiga-configurada')
  vi.stubEnv('CRM_PROVIDER', 'rdstation')
  vi.stubEnv('CONTACT_TO', 'interno@example.invalid')
  mocks.mail.mockResolvedValue({ ok: true })
  mocks.query.mockResolvedValue({ rows: [{ id: '500' }] })
})
afterEach(() => vi.unstubAllEnvs())

describe('formulário sem integração RD no servidor', () => {
  it.each([
    'proposta',
    'contato',
  ] as const)('preserva CMS e dois e-mails em %s, sem RD', async (form) => {
    const result = await submitForm(
      form,
      {
        tipo: 'Condomínio residencial',
        nome: 'Maria',
        nomeCondominio: 'Aurora',
        telefone: '+5581999999999',
        email: 'maria@example.invalid',
        cidade: 'Recife e região',
        assunto: 'proposta-comercial',
        mensagem: 'Gostaria de uma proposta para meu condomínio.',
      },
      'token',
    )
    expect(result.ok).toBe(true)
    const insert = mocks.query.mock.calls.find(([sql]) => sql.includes('insert into cms.leads'))
    expect(insert).toBeDefined()
    expect(insert?.[1]?.[6]).toBeNull()
    expect(mocks.mail).toHaveBeenCalledTimes(2)
    expect(mocks.crm).not.toHaveBeenCalled()
    expect(mocks.marketing).not.toHaveBeenCalled()
    expect(mocks.after).not.toHaveBeenCalled()
  })

  it('proposta rápida preserva protocolo e notificação interna, sem snapshot nem callback RD', async () => {
    const result = await submitPropostaRapida(
      {
        nome: 'Maria',
        telefone: '+5581999999999',
        cidade: 'Recife e região',
      },
      'token',
    )
    expect(result).toMatchObject({ ok: true, protocolo: expect.any(String) })
    const insert = mocks.query.mock.calls.find(([sql]) => sql.includes('insert into cms.leads'))
    expect(insert?.[1]?.[6]).toBeNull()
    expect(mocks.mail).toHaveBeenCalledOnce()
    expect(mocks.crm).not.toHaveBeenCalled()
    expect(mocks.marketing).not.toHaveBeenCalled()
    expect(mocks.after).not.toHaveBeenCalled()
  })
})
