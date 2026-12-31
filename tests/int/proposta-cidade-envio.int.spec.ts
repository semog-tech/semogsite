import { render } from '@react-email/render'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { limparAfterCrm, rodarAfterCrm } from './helpers/afterCrm'
import { respostaComLotacao } from './helpers/lotacaoExperience'

/** A proposta das landings de cidade chega ao CMS e ao comercial da praça, sem envio RD no servidor. */

const queryMock = vi.fn()
const sendMailMock = vi.fn()
const verifyTurnstileMock = vi.fn()
const headersMock = vi.fn()
const cookiesMock = vi.fn()
const pushLeadMock = vi.fn()

vi.mock('server-only', () => ({}))
vi.mock('next/server', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/server')>()),
  after: (await import('./helpers/afterCrm')).agendarAfterCrm,
}))
vi.mock('@/lib/crm/send-lead', () => ({
  enviarLeadAoCrm: (...args: unknown[]) => pushLeadMock(...args),
}))
vi.mock('@/lib/db', () => ({ query: (...args: unknown[]) => queryMock(...args) }))
vi.mock('@/lib/sendgrid', () => ({ sendMail: (...args: unknown[]) => sendMailMock(...args) }))
vi.mock('@/lib/turnstile', () => ({
  verifyTurnstile: (...args: unknown[]) => verifyTurnstileMock(...args),
}))
vi.mock('next/headers', () => ({
  headers: (...args: unknown[]) => headersMock(...args),
  cookies: (...args: unknown[]) => cookiesMock(...args),
}))

const actions = await import('@/app/(frontend)/_actions/submit-form')
const { CITY_LANDINGS } = await import('@/data/cityLandings')

/** O que o `PropostaForm` compacto manda numa landing de Recife. */
const envio = {
  tipo: 'Condomínio residencial',
  nome: 'Maria Souza',
  email: 'maria@exemplo.com.br',
  telefone: '+5581999501388',
  nomeCondominio: '',
  cidade: 'Recife e região',
}

let ipSeq = 0
function proximoIp() {
  ipSeq += 1
  return { get: (name: string) => (name === 'x-forwarded-for' ? `198.51.100.${ipSeq}` : null) }
}

function insert(): [string, unknown[]] {
  const chamada = queryMock.mock.calls.find(([sql]) =>
    /insert into cms\.leads/i.test(sql as string),
  )
  if (!chamada) throw new Error('nenhum INSERT em cms.leads')
  return chamada as [string, unknown[]]
}

beforeEach(() => {
  vi.resetAllMocks()
  limparAfterCrm()
  queryMock.mockImplementation(async (sql: string) => respostaComLotacao(sql, '321'))
  sendMailMock.mockResolvedValue({ ok: true })
  verifyTurnstileMock.mockResolvedValue(true)
  cookiesMock.mockResolvedValue({ get: () => undefined })
  pushLeadMock.mockResolvedValue({ ok: true })
  headersMock.mockResolvedValue(proximoIp())
})
afterEach(() => {
  vi.unstubAllEnvs()
})

describe('proposta das landings de cidade', () => {
  it('aba aberta antes do fim do teste A/B ainda envia: o campo extra é descartado', async () => {
    const result = await actions.submitForm('proposta', { ...envio, testeFormulario: 'a' }, 'token')
    await rodarAfterCrm()

    expect(result.ok).toBe(true)
    const [, params] = insert()
    expect(params[0]).toBe('proposta')
    expect(params[1]).toMatchObject({ email: 'maria@exemplo.com.br' })
    expect(params[1]).not.toHaveProperty('testeFormulario')
  })

  /**
   * As quatro landings, com a cidade que cada uma põe no hidden
   * (`CITY_LANDINGS[…].cidadeNoFormulario`) e o comercial que recebe o
   * e-mail (`PROPOSTA_CIDADE_TO` em `submit-form.ts`).
   */
  const PRACAS = [
    { landing: 'recife', unidade: 'Recife', para: ['ivan@semog.com.br'] },
    { landing: 'joao-pessoa', unidade: 'João Pessoa', para: ['daiane@semog.com.br'] },
    { landing: 'campina-grande', unidade: 'Campina Grande', para: ['daiane@semog.com.br'] },
    { landing: 'belem', unidade: 'Belém', para: ['galvao@semog.com.br'] },
  ] as const

  it('cobre as quatro landings de cidade', () => {
    expect(Object.keys(CITY_LANDINGS).sort()).toEqual(PRACAS.map((p) => p.landing).sort())
  })

  it.each(PRACAS)('$landing: preserva nome, telefone e cidade no CMS, sem CRM', async ({
    landing,
  }) => {
    const cidade = CITY_LANDINGS[landing].cidadeNoFormulario
    await actions.submitForm('proposta', { ...envio, cidade }, 'token')
    await rodarAfterCrm()
    const [, params] = insert()
    expect(params[1]).toMatchObject({
      nome: 'Maria Souza',
      telefone: '+5581999501388',
      cidade,
    })
    expect(pushLeadMock).not.toHaveBeenCalled()
  })

  it.each(PRACAS)('$landing: o e-mail vai a $para com nome, WhatsApp e cidade', async ({
    landing,
    para,
  }) => {
    const cidade = CITY_LANDINGS[landing].cidadeNoFormulario
    await actions.submitForm('proposta', { ...envio, cidade }, 'token')
    await rodarAfterCrm()

    // Notificação interna e, porque há e-mail, a confirmação a quem pediu.
    expect(sendMailMock).toHaveBeenCalledTimes(2)
    expect(sendMailMock.mock.calls[1][0].to).toContain('maria@exemplo.com.br')
    const [mail] = sendMailMock.mock.calls[0] as [{ to: string[]; react: React.ReactElement }]
    expect(mail.to).toEqual(para)
    const texto = await render(mail.react, { plainText: true })
    expect(texto).toContain('Maria Souza')
    expect(texto).toContain('+5581999501388')
    expect(texto).toContain(cidade)
  })

  it('Turnstile recusado não grava nada', async () => {
    verifyTurnstileMock.mockResolvedValue(false)
    const result = await actions.submitForm('proposta', envio, 'token')

    expect(result.ok).toBe(false)
    expect(queryMock.mock.calls.some(([sql]) => /insert into cms\.leads/i.test(sql))).toBe(false)
  })
})
