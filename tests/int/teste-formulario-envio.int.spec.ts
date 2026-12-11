import { render } from '@react-email/render'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { limparAfterCrm, rodarAfterCrm } from './helpers/afterCrm'
import { respostaComLotacao } from './helpers/lotacaoExperience'

/** A variante b preserva os dados no CMS e no e-mail, sem envio RD no servidor. */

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
const { propostaRapidaSchema, propostaSchema } = await import('@/lib/form-schemas')
const { CITY_LANDINGS } = await import('@/data/cityLandings')

/** O que o `PropostaCurtaForm` manda numa landing de Recife. */
const envioB = {
  nome: 'Maria Souza',
  telefone: '+5581999501388',
  nomeCondominio: '',
  cidade: 'Recife e região',
  testeFormulario: 'b',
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

describe('schemas aceitam a variante do teste e só ela', () => {
  it('a e b passam; outro valor é recusado; ausente continua valendo (triagem, outras páginas)', () => {
    expect(propostaRapidaSchema.safeParse(envioB).success).toBe(true)
    expect(propostaRapidaSchema.safeParse({ ...envioB, testeFormulario: 'c' }).success).toBe(false)
    const { testeFormulario: _, ...semTeste } = envioB
    expect(propostaRapidaSchema.safeParse(semTeste).success).toBe(true)

    const completa = {
      tipo: 'Condomínio residencial',
      nome: 'Maria Souza',
      email: 'maria@exemplo.com.br',
      telefone: '+5581999501388',
      cidade: 'Recife e região',
    }
    const r = propostaSchema.safeParse({ ...completa, testeFormulario: 'a' })
    expect(r.success && r.data.testeFormulario).toBe('a')
    expect(propostaSchema.safeParse({ ...completa, testeFormulario: 'x' }).success).toBe(false)
  })
})

describe('envio do braço b', () => {
  it('grava a variante na linha do lead, como proposta', async () => {
    const result = await actions.submitPropostaRapida(envioB, 'token')
    await rodarAfterCrm()

    expect(result.ok).toBe(true)
    const [, params] = insert()
    expect(params[0]).toBe('proposta')
    expect(params[1]).toMatchObject({
      nome: 'Maria Souza',
      telefone: '+5581999501388',
      cidade: 'Recife e região',
      testeFormulario: 'b',
    })
  })

  /**
   * As quatro landings, com a cidade que cada uma põe no hidden
   * (`CITY_LANDINGS[…].cidadeNoFormulario`) e o comercial que recebe o
   * e-mail (`PROPOSTA_CIDADE_TO` em `submit-form.ts`).
   */
  const PRACAS = [
    { landing: 'recife', unidade: 'Recife', para: ['ivan@semog.com.br'] },
    { landing: 'joao-pessoa', unidade: 'João Pessoa', para: ['comercial.pb@semog.com.br'] },
    { landing: 'campina-grande', unidade: 'Campina Grande', para: ['comercial.pb@semog.com.br'] },
    { landing: 'belem', unidade: 'Belém', para: ['galvao@semog.com.br'] },
  ] as const

  it('cobre as quatro landings de cidade', () => {
    expect(Object.keys(CITY_LANDINGS).sort()).toEqual(PRACAS.map((p) => p.landing).sort())
  })

  it.each(PRACAS)('$landing: preserva nome, telefone e cidade no CMS, sem CRM', async ({
    landing,
  }) => {
    const cidade = CITY_LANDINGS[landing].cidadeNoFormulario
    await actions.submitPropostaRapida({ ...envioB, cidade }, 'token')
    await rodarAfterCrm()
    const [, params] = insert()
    expect(params[1]).toMatchObject({
      nome: 'Maria Souza',
      telefone: '+5581999501388',
      cidade,
      testeFormulario: 'b',
    })
    expect(pushLeadMock).not.toHaveBeenCalled()
  })

  it.each(PRACAS)('$landing: o e-mail vai a $para com nome, WhatsApp, cidade e a variante', async ({
    landing,
    para,
  }) => {
    const cidade = CITY_LANDINGS[landing].cidadeNoFormulario
    await actions.submitPropostaRapida({ ...envioB, cidade }, 'token')
    await rodarAfterCrm()

    expect(sendMailMock).toHaveBeenCalledTimes(1)
    const [mail] = sendMailMock.mock.calls[0] as [{ to: string[]; react: React.ReactElement }]
    expect(mail.to).toEqual(para)
    const texto = await render(mail.react, { plainText: true })
    expect(texto).toContain('Maria Souza')
    expect(texto).toContain('+5581999501388')
    expect(texto).toContain(cidade)
    expect(texto).toContain('Teste A/B do formulário (variante)')
  })

  it('Turnstile recusado não grava nada (as proteções valem para o b)', async () => {
    verifyTurnstileMock.mockResolvedValue(false)
    const result = await actions.submitPropostaRapida(envioB, 'token')

    expect(result.ok).toBe(false)
    expect(queryMock.mock.calls.some(([sql]) => /insert into cms\.leads/i.test(sql))).toBe(false)
  })
})

describe('envio do braço a', () => {
  it('grava testeFormulario a na linha do lead', async () => {
    const result = await actions.submitForm(
      'proposta',
      {
        tipo: 'Condomínio residencial',
        nome: 'Maria Souza',
        email: 'maria@exemplo.com.br',
        telefone: '+5581999501388',
        cidade: 'Recife e região',
        testeFormulario: 'a',
      },
      'token',
    )
    await rodarAfterCrm()

    expect(result.ok).toBe(true)
    const [, params] = insert()
    expect(params[1]).toMatchObject({ testeFormulario: 'a', email: 'maria@exemplo.com.br' })
  })
})
