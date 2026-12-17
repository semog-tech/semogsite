import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { bancoRecibos, statusAds } from './bancoRecibos'

/**
 * Cron `upload-ads-conversions`: lê `cms.leads` **e** `cms.whatsapp_clicks` via
 * `pg` (`@/lib/db`) e sobe cada um pra sua ação de conversão no Google Ads.
 * Aqui mockamos `@/lib/db` (query), `google-auth-library` (JWT) e o `fetch`
 * global (Data Manager API) pra exercitar o pipeline real (Bearer → guarda de
 * env vars → SELECTs → upload → UPDATE `uploaded_to_ads`) sem tocar
 * Postgres/Google de verdade.
 *
 * Ordem das chamadas de `query` na rota: (1) SELECT leads, (2) SELECT whatsapp,
 * (3) UPDATE leads se o lote subiu, (4) UPDATE whatsapp se o lote subiu.
 */

const recibos = bancoRecibos()
const queryMock = vi.fn()
const authorizeMock = vi.fn()
const fetchMock = vi.fn()

// `@/lib/adsConsent` importa `server-only`, que lança no jsdom do vitest —
// mesma neutralização já usada em `exact-push-lead`/`experience-exact-guard`.
vi.mock('server-only', () => ({}))

vi.mock('@/lib/db', () => ({
  query: (sql: string, params: string[]) => recibos.query(sql, params) ?? queryMock(sql, params),
}))

// Classe de verdade (não `vi.fn().mockImplementation(...)`) porque
// `vi.resetAllMocks()` no `beforeEach` limpa a implementação de qualquer
// `vi.fn()` — se `JWT` fosse um mock direto, o reset apagaria o
// `mockImplementation` e `new JWT(...)` viraria um objeto vazio sem
// `.authorize`. Só `authorizeMock` (reconfigurado a cada teste) é mock.
vi.mock('google-auth-library', () => ({
  JWT: class {
    authorize() {
      return authorizeMock()
    }
  },
}))

// Import só depois dos `vi.mock` acima (hoisted pelo Vitest).
const { GET } = await import('@/app/api/cron/upload-ads-conversions/route')

const ENV_VARS = {
  CRON_SECRET: 'segredo-de-teste',
  GOOGLE_ADS_LOGIN_CUSTOMER_ID: '1112223333',
  GOOGLE_ADS_CUSTOMER_ID: '4445556666',
  GOOGLE_ADS_CONVERSION_ACTION_ID: '999',
  GOOGLE_ADS_IMPERSONATED_EMAIL: 'sa-impersonado@semog.com.br',
  GOOGLE_SA_JSON: JSON.stringify({
    client_email: 'fake@fake.iam.gserviceaccount.com',
    private_key: 'chave-fake',
  }),
} as const

/** Fake `Request` só com o header `authorization` usado pela rota. */
function fakeRequest(bearer?: string): Request {
  const headers = new Headers()
  if (bearer !== undefined) headers.set('authorization', `Bearer ${bearer}`)
  return new Request('http://localhost/api/cron/upload-ads-conversions', { headers })
}

const leadComGclid = {
  id: '42',
  created_at: '2026-07-20T12:00:00.000Z',
  gclid: 'Cj0KCQjw-fake-gclid',
}

const cliqueWhatsapp = {
  id: '7',
  created_at: '2026-07-21T09:30:00.000Z',
  gclid: 'Cj0KCQjw-fake-gclid-wa',
}

/** Os 2 SELECTs, na ordem: leads e depois whatsapp. */
function selects(leads: unknown[], whatsapp: unknown[] = []) {
  queryMock.mockResolvedValueOnce({ rows: leads })
  queryMock.mockResolvedValueOnce({ rows: whatsapp })
}

type Resposta = {
  ok: boolean
  leads: { considered: number; ok: boolean }
  whatsapp: { considered: number; ok: boolean; skipped?: string }
  error?: string
}

describe('cron upload-ads-conversions', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    recibos.dados.clear()
    for (const [k, v] of Object.entries(ENV_VARS)) process.env[k] = v
    delete process.env.GOOGLE_ADS_WHATSAPP_CONVERSION_ACTION_ID
    authorizeMock.mockResolvedValue({ access_token: 'access-token-fake' })
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ requestId: 'recibo' }),
    })
  })

  afterEach(() => {
    for (const k of Object.keys(ENV_VARS)) delete process.env[k]
    delete process.env.GOOGLE_ADS_WHATSAPP_CONVERSION_ACTION_ID
    vi.unstubAllGlobals()
  })

  it('duas execuções concorrentes reservam só um envio e preservam o corte UTC', async () => {
    queryMock.mockImplementation(async (sql: string) => ({
      rows: sql.includes('from cms.leads') ? [leadComGclid] : [],
    }))
    const antes = Date.now()
    await Promise.all([
      GET(fakeRequest(ENV_VARS.CRON_SECRET)),
      GET(fakeRequest(ENV_VARS.CRON_SECRET)),
    ])
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(recibos.dados.get('lead-42')?.estado).toBe('processando')
    const corte = Date.parse(queryMock.mock.calls[0][1][0])
    expect(corte).toBeGreaterThanOrEqual(antes - 72 * 3600000)
    expect(corte).toBeLessThanOrEqual(Date.now() - 72 * 3600000)
  })

  it('resposta perdida mantém incerteza, sem novo POST mesmo em outra rodada', async () => {
    fetchMock.mockRejectedValueOnce(new Error('timeout'))
    for (let i = 0; i < 2; i++) {
      selects([leadComGclid])
      const res = await GET(fakeRequest(ENV_VARS.CRON_SECRET))
      expect(res.status).toBe(502)
      expect((await res.json()).leads.contagem.incerto).toBe(1)
    }
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(queryMock).toHaveBeenCalledTimes(4)
  })

  it('recusa explícita permite repetir só o mesmo payload', async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({ error: { status: 'UNAVAILABLE' } }, { status: 429 }),
    )
    for (const gclid of [leadComGclid.gclid, 'alterado', leadComGclid.gclid]) {
      selects([{ ...leadComGclid, gclid }])
      await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    }
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[0][1].body).toEqual(fetchMock.mock.calls[1][1].body)
  })

  it('parcial não confirma, só sucesso e duplicata da transação permitem marcar', async () => {
    const linhas = ['42', '43', '44', '45', '46'].map((id) => ({ ...leadComGclid, id }))
    for (const linha of linhas)
      fetchMock.mockResolvedValueOnce(Response.json({ requestId: linha.id }))
    selects(linhas)
    await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    selects(linhas)
    const falha = (codigo: string) =>
      statusAds('999', 'FAILED', {
        errorInfo: {
          errorCounts: [{ reason: `PROCESSING_ERROR_REASON_${codigo}`, recordCount: '1' }],
        },
      })
    fetchMock
      .mockResolvedValueOnce(statusAds())
      .mockResolvedValueOnce(statusAds('999', 'PARTIAL_SUCCESS'))
      .mockResolvedValueOnce(falha('DUPLICATE_TRANSACTION_ID'))
      .mockResolvedValueOnce(falha('DUPLICATE_GCLID'))
      .mockResolvedValueOnce(statusAds('888'))
    const res = await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    expect(res.status).toBe(502)
    expect((await res.json()).leads.contagem).toEqual({
      confirmado: 1,
      incerto: 2,
      duplicado: 1,
      erro: 1,
    })
    expect(queryMock.mock.calls[4][1]).toEqual([['42', '44']])
  })
  it('200 sem requestId não confirma o lote', async () => {
    selects([leadComGclid])
    fetchMock.mockResolvedValueOnce(Response.json({}))
    const res = await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    expect((await res.json()).leads.ok).toBe(false)
    expect(queryMock).toHaveBeenCalledTimes(2)
  })

  it('401 sem Bearer correto — não toca no banco nem no fetch', async () => {
    const res = await GET(fakeRequest('token-errado'))
    expect(res.status).toBe(401)
    expect(queryMock).not.toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('401 sem header de autorização nenhum', async () => {
    const res = await GET(fakeRequest())
    expect(res.status).toBe(401)
  })

  it('500 quando faltam env vars do Google Ads (mesmo com Bearer correto)', async () => {
    delete process.env.GOOGLE_SA_JSON
    const res = await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    expect(res.status).toBe(500)
    expect(queryMock).not.toHaveBeenCalled()
  })

  it('SELECT de leads filtra gclid presente, form de captação e uploaded_to_ads=false', async () => {
    selects([])
    await GET(fakeRequest(ENV_VARS.CRON_SECRET))

    const [sql] = queryMock.mock.calls[0] as [string, unknown[]]
    expect(sql).toMatch(/from cms\.leads/i)
    expect(sql).toMatch(/gclid is not null/i)
    expect(sql).toMatch(/uploaded_to_ads\s*=\s*false/i)
    expect(sql).toMatch(/form\s*=\s*'proposta'/i)
  })

  it('SELECT inclui contato só quando assunto = proposta-comercial (atendimento fica de fora)', async () => {
    selects([])
    await GET(fakeRequest(ENV_VARS.CRON_SECRET))

    const [sql] = queryMock.mock.calls[0] as [string, unknown[]]
    // O form "contato" é majoritariamente atendimento a quem já é cliente
    // (segunda via de boleto, CND, acordo…). Só pode entrar acompanhado do
    // filtro de assunto — nunca `form = 'contato'` sozinho.
    expect(sql).toMatch(/form\s*=\s*'contato'\s*and\s*data->>'assunto'\s*=\s*'proposta-comercial'/i)
    expect(sql).not.toMatch(/form\s*=\s*'contato'\s*\)/i)
  })

  it('SELECT de whatsapp busca cliques com gclid ainda não enviados', async () => {
    selects([])
    await GET(fakeRequest(ENV_VARS.CRON_SECRET))

    const [sql] = queryMock.mock.calls[1] as [string, unknown[]]
    expect(sql).toMatch(/from cms\.whatsapp_clicks/i)
    expect(sql).toMatch(/gclid is not null/i)
    expect(sql).toMatch(/uploaded_to_ads\s*=\s*false/i)
  })

  it('SELECT de whatsapp deixa de fora todos os caminhos da triagem', async () => {
    selects([])
    await GET(fakeRequest(ENV_VARS.CRON_SECRET))

    const [sql, params] = queryMock.mock.calls[1] as [string, unknown[]]
    // Da triagem só a proposta vira conversão, e ela já conta pela ação do
    // formulário: cliente, restrita, outro assunto e o clique pós-proposta
    // ficam fora. As seções antigas (botão sem JS, cabeçalho, rodapé,
    // conteúdo) continuam subindo.
    const excluidas = params[1] as string[]
    expect([...excluidas].sort()).toEqual([
      'triagem_cliente',
      'triagem_outro',
      'triagem_proposta',
      'triagem_restrita',
    ])
    for (const antiga of ['botao_flutuante', 'cabecalho', 'rodape', 'conteudo']) {
      expect(excluidas).not.toContain(antiga)
    }
    // `section` nula (clique antigo) não pode sumir: `null <> all(...)` é nulo,
    // e sem o `coalesce` o WHERE descartaria esses cliques em silêncio.
    expect(sql).toMatch(/coalesce\(section, ''\) <> all\(\$2::text\[\]\)/i)
  })

  it('nada pendente: não chama fetch nem UPDATE', async () => {
    selects([])
    const res = await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    const json = (await res.json()) as Resposta

    expect(json.leads.considered).toBe(0)
    expect(json.whatsapp.considered).toBe(0)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(queryMock).toHaveBeenCalledTimes(2) // só os 2 SELECTs
  })

  it('lead com gclid: sobe a conversão e só marca uploaded_to_ads=true depois do OK do Google', async () => {
    selects([leadComGclid])
    queryMock.mockResolvedValueOnce({ rows: [] }) // UPDATE leads

    const res = await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    const json = (await res.json()) as Resposta

    expect(res.status).toBe(200)
    expect(json.ok).toBe(true)
    expect(json.leads.considered).toBe(1)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit]
    const body = JSON.parse(options.body as string)
    expect(body.destinations[0].productDestinationId).toBe('999')
    expect(body.events).toHaveLength(1)
    expect(body.events[0].adIdentifiers.gclid).toBe(leadComGclid.gclid)
    // eventTimestamp deriva do created_at do lead, não de Date.now().
    expect(body.events[0].eventTimestamp).toBe(new Date(leadComGclid.created_at).toISOString())

    expect(body.events[0]).toMatchObject({
      currency: 'BRL',
      conversionValue: 1,
      transactionId: 'lead-42',
    })
    expect(queryMock).toHaveBeenCalledTimes(2)
    queryMock.mockReset()
    selects([leadComGclid])
    fetchMock.mockResolvedValueOnce(statusAds())
    await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    expect(fetchMock.mock.calls[1][0]).toContain('requestStatus:retrieve?requestId=recibo')
    // UPDATE só depois do upload confirmado — 3ª chamada (2 SELECTs antes),
    // uma única atualização em lote (`= any($1)`), não um UPDATE por lead.
    expect(queryMock).toHaveBeenCalledTimes(3)
    const [updateSql, updateParams] = queryMock.mock.calls[2] as [string, unknown[]]
    expect(updateSql).toMatch(/update cms\.leads/i)
    expect(updateSql).toMatch(/uploaded_to_ads\s*=\s*true/i)
    expect(updateSql).toMatch(/where id = any\(\$1(::bigint\[\])?\)/i)
    expect(updateParams).toHaveLength(1)
    expect(updateParams[0]).toEqual([leadComGclid.id])
  })

  it('transactionId é prefixado por origem — lead e clique de WhatsApp com mesmo id nunca colidem no dedupe do Google', async () => {
    process.env.GOOGLE_ADS_WHATSAPP_CONVERSION_ACTION_ID = '888'
    // Mesmo id numérico nas duas tabelas: é exatamente o caso que o prefixo
    // protege. Sem ele, o Google dedupe um contra o outro e some com uma das
    // conversões.
    selects([{ ...leadComGclid, id: '5' }], [{ ...cliqueWhatsapp, id: '5' }])
    queryMock.mockResolvedValue({ rows: [] }) // UPDATEs

    await GET(fakeRequest(ENV_VARS.CRON_SECRET))

    const [, leadOpts] = fetchMock.mock.calls[0] as [string, RequestInit]
    const [, waOpts] = fetchMock.mock.calls[1] as [string, RequestInit]
    const leadBody = JSON.parse(leadOpts.body as string)
    const waBody = JSON.parse(waOpts.body as string)

    expect(leadBody.events[0].transactionId).toBe('lead-5')
    expect(waBody.events[0].transactionId).toBe('wa-5')
    expect(leadBody.events[0].transactionId).not.toBe(waBody.events[0].transactionId)
  })

  it('clique de WhatsApp vai pra ação de conversão PRÓPRIA, não pra do formulário', async () => {
    process.env.GOOGLE_ADS_WHATSAPP_CONVERSION_ACTION_ID = '888'
    selects([], [cliqueWhatsapp])
    queryMock.mockResolvedValueOnce({ rows: [] }) // UPDATE whatsapp

    const res = await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    const json = (await res.json()) as Resposta

    expect(json.whatsapp.considered).toBe(1)
    expect(fetchMock).toHaveBeenCalledTimes(1) // só o lote de whatsapp
    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit]
    const body = JSON.parse(options.body as string)
    expect(body.destinations[0].productDestinationId).toBe('888')
    expect(body.events[0].adIdentifiers.gclid).toBe(cliqueWhatsapp.gclid)

    queryMock.mockReset()
    selects([], [cliqueWhatsapp])
    fetchMock.mockResolvedValueOnce(statusAds('888'))
    await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    const [updateSql] = queryMock.mock.calls[2] as [string, unknown[]]
    expect(updateSql).toMatch(/update cms\.whatsapp_clicks/i)
  })

  it('sem a env var do WhatsApp: pula esse lote sem derrubar o upload dos leads', async () => {
    // A ação WhatsApp foi retirada intencionalmente do Ads em 11/12/2026.
    // Sem essa configuração, o lote de leads continua funcionando.
    selects([leadComGclid], [cliqueWhatsapp])
    queryMock.mockResolvedValueOnce({ rows: [] }) // UPDATE leads

    const res = await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    const json = (await res.json()) as Resposta

    expect(res.status).toBe(200)
    expect(json.ok).toBe(true)
    expect(json.leads.considered).toBe(1)
    expect(json.whatsapp.skipped).toMatch(/GOOGLE_ADS_WHATSAPP_CONVERSION_ACTION_ID/)
    expect(fetchMock).toHaveBeenCalledTimes(1) // só os leads subiram
    // Nenhum UPDATE em whatsapp_clicks: eles continuam pendentes pra quando a
    // ação existir.
    const updates = queryMock.mock.calls.filter(([sql]) =>
      /update cms\.whatsapp_clicks/i.test(sql as string),
    )
    expect(updates).toHaveLength(0)
  })

  it('Google recusa o upload (res.ok=false): NÃO marca uploaded_to_ads (retry natural amanhã)', async () => {
    selects([leadComGclid])
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'invalid gclid' }),
    })

    const res = await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    const json = (await res.json()) as Resposta

    expect(json.ok).toBe(false)
    // Só os 2 SELECTs — nenhum UPDATE porque o Google recusou o lote.
    expect(queryMock).toHaveBeenCalledTimes(2)
  })

  it('múltiplos leads: um único UPDATE em lote (`= any($1)`) com todos os ids, não um por lead', async () => {
    const lead2 = { ...leadComGclid, id: '43', gclid: 'outro-gclid-fake' }
    selects([leadComGclid, lead2])
    await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    queryMock.mockReset()
    fetchMock.mockResolvedValueOnce(statusAds()).mockResolvedValueOnce(statusAds())
    selects([leadComGclid, lead2])
    queryMock.mockResolvedValue({ rows: [] })

    await GET(fakeRequest(ENV_VARS.CRON_SECRET))

    // 2 SELECTs + 1 único UPDATE atômico (não N UPDATEs sequenciais) — evita
    // estado parcial se o processo morrer no meio de um loop de updates.
    expect(queryMock).toHaveBeenCalledTimes(3)
    const [updateSql, updateParams] = queryMock.mock.calls[2] as [string, unknown[]]
    expect(updateSql).toMatch(/update cms\.leads/i)
    expect(updateSql).toMatch(/where id = any\(\$1(::bigint\[\])?\)/i)
    expect(updateParams).toHaveLength(1)
    expect(updateParams[0]).toEqual([leadComGclid.id, lead2.id])
  })

  it('cenário de update parcial não é possível: a marcação é um único array-update, não N updates individuais que poderiam falhar no meio', async () => {
    // Regressão do bug: um loop `for (lead of leads) await query(update ... id = $1)`
    // permitiria a exceção da 2ª chamada deixar o 1º lead já enviado ao Google
    // mas ainda com uploaded_to_ads=false — reentrando no SELECT de amanhã e
    // sendo reenviado (double-count). Com o update em lote isso não é possível
    // porque só existe UMA chamada de UPDATE pra todo o lote.
    const lead2 = { ...leadComGclid, id: '43', gclid: 'outro-gclid-fake' }
    selects([leadComGclid, lead2])
    await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    queryMock.mockReset()
    fetchMock.mockResolvedValueOnce(statusAds()).mockResolvedValueOnce(statusAds())
    selects([leadComGclid, lead2])
    queryMock.mockRejectedValueOnce(new Error('conexão caiu no meio do UPDATE'))

    const res = await GET(fakeRequest(ENV_VARS.CRON_SECRET))
    const json = (await res.json()) as Resposta

    expect(res.status).toBe(502)
    expect(json.leads).toMatchObject({ ok: false, motivos: ['ERRO_MARCACAO'] })
    expect(queryMock).toHaveBeenCalledTimes(3) // 2 SELECTs + 1 UPDATE (que falhou)
  })

  it('SELECT de leads traz o tipo do clique gravado em data', async () => {
    selects([])

    await GET(fakeRequest(ENV_VARS.CRON_SECRET))

    const [sql] = queryMock.mock.calls[0] as [string, unknown[]]
    expect(sql).toContain("data->>'origem — Tipo do clique (Google Ads)' as tipo_de_clique")
  })

  it.each([
    ['gbraid', 'gbraid'],
    ['wbraid', 'wbraid'],
    [null, 'gclid'],
    ['desconhecido', 'gclid'],
  ])('tipo %s sobe no campo %s de AdIdentifiers, e só nele', async (tipo, campo) => {
    selects([{ ...leadComGclid, tipo_de_clique: tipo }])
    queryMock.mockResolvedValueOnce({ rows: [] }) // UPDATE leads

    await GET(fakeRequest(ENV_VARS.CRON_SECRET))

    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit]
    const body = JSON.parse(options.body as string)
    expect(body.events[0].adIdentifiers).toEqual({ [campo]: leadComGclid.gclid })
  })
})
