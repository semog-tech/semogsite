import { JWT } from 'google-auth-library'
import { NextResponse } from 'next/server'
import { paraDataManager } from '@/lib/adsConsent'
import {
  corteDaJanelaRd,
  type LinhaMarcoRd,
  MARCOS_RD,
  type MarcoPendente,
  type MarcoRd,
  SQL_MARCOS_RD,
  SQL_REGISTRAR_RD,
  selecionarMarcosRd,
} from '@/lib/conversoesRd'
import { query } from '@/lib/db'
import { TIPO_CLIQUE_FIELD } from '@/lib/forms'
import { type Desfecho, processarEvento, registrarExecucao } from '@/lib/recibosAds'
import { SECOES_FORA_DO_ADS } from '@/lib/triagem'

/** Cloudflare: uma transação por recibo Data Manager v1. Os filtros de
 * entrada não encerram a reconciliação de um recibo já obtido.
 * Ver docs/ads-conversoes-rd.md. */
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 30

const SCOPE = 'https://www.googleapis.com/auth/datamanager'
const WINDOW_DAYS = 3

/** Bigint (`id`) volta do `pg` como string — sem type parser custom. */
type PendingRow = {
  id: string
  created_at: string | Date
  /** O click id do Google; apesar do nome da coluna, pode ser gbraid ou wbraid. */
  gclid: string
  /** `TIPO_CLIQUE_FIELD` do lead; só existe no SELECT de leads. Ausente = gclid. */
  tipo_de_clique?: string | null
  /**
   * Consentimento de publicidade gravado na captura ('granted' | 'denied').
   * `null` nas linhas anteriores à coluna existir — ver `paraDataManager`,
   * que documenta como elas são tratadas e até quando isso importa.
   */
  ads_consent: string | null
}

type TipoDeClique = 'gclid' | 'gbraid' | 'wbraid'

/** Tipo gravado em `data` (`TIPO_CLIQUE_FIELD`); ausente ou desconhecido = gclid, o formato de hoje. */
function tipoDeClique(valor: string | null | undefined): TipoDeClique {
  return valor === 'gbraid' || valor === 'wbraid' ? valor : 'gclid'
}

type EventoDataManager = { transactionId: string }

type BatchResult = {
  considered: number
  ok: boolean
  contagem?: Partial<Record<Desfecho['estado'], number>>
  motivos?: string[]
  skipped?: string
}

export async function GET(req: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const {
    GOOGLE_ADS_LOGIN_CUSTOMER_ID: LOGIN,
    GOOGLE_ADS_CUSTOMER_ID: CUSTOMER,
    GOOGLE_ADS_CONVERSION_ACTION_ID: CONV_ACTION,
    GOOGLE_ADS_WHATSAPP_CONVERSION_ACTION_ID: WA_ACTION,
    GOOGLE_ADS_IMPERSONATED_EMAIL: SUBJECT,
    GOOGLE_SA_JSON,
  } = process.env

  // A conversão WhatsApp foi retirada por decisão de Leandro em 11/12/2026.
  // Sem WA_ACTION, pular esse lote preserva o upload de leads e marcos RD.
  if (!LOGIN || !CUSTOMER || !CONV_ACTION || !SUBJECT || !GOOGLE_SA_JSON) {
    return NextResponse.json(
      { error: 'faltam variáveis de ambiente do Google Ads' },
      { status: 500 },
    )
  }

  try {
    const cutoff = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString()

    // Leads com gclid que são de fato CAPTAÇÃO, ainda não enviados
    // (`uploaded_to_ads = false`) e dentro da janela de retenção.
    //
    // O form "proposta" é captação por definição. O form "contato" **não**:
    // 7 dos 9 `ASSUNTO_OPTIONS` (`src/lib/form-schemas.ts`) são atendimento a
    // condômino que já é cliente — segunda via de boleto, CND, acordo de
    // pagamento, alteração de titularidade, declaração de quitação, reserva de
    // área comum, dúvida geral. Subir isso como conversão ensinaria o Smart
    // Bidding a comprar clique de quem já é cliente — exatamente o erro que a
    // conta tinha antes (otimizar por pageview/rota no mapa). Só
    // `assunto = 'proposta-comercial'` é pedido de proposta, e aí sim conta,
    // na mesma ação `Proposta (servidor) - gclid` (mesma intenção de compra).
    const selecaoLeads = await query<PendingRow>(
      `select id, created_at, gclid, ads_consent, data->>'${TIPO_CLIQUE_FIELD}' as tipo_de_clique
         from cms.leads
       where gclid is not null
         and (form = 'proposta' or (form = 'contato' and data->>'assunto' = 'proposta-comercial'))
         and uploaded_to_ads = false and created_at <= now()
         and (created_at > $1 or exists (select 1 from cms.ads_recibos r
           where r.transacao='lead-' || id and r.estado in ('processando','confirmado','duplicado')))
       order by created_at desc`,
      [cutoff],
    ).catch(() => null)
    const leads = selecaoLeads?.rows ?? []

    // Nenhum clique saído da triagem do botão flutuante conta como conversão:
    // cliente é atendimento, outro assunto é indefinido, e a proposta já conta
    // pela ação do formulário — ver `SECOES_FORA_DO_ADS`. O `coalesce` é necessário:
    // `section` é nula em clique antigo ou com seção recusada pelo beacon, e
    // `null not in (...)` dá nulo, o que descartaria esses cliques em silêncio.
    const selecaoWhatsApp = await query<PendingRow>(
      `select id, created_at, gclid, ads_consent from cms.whatsapp_clicks
       where gclid is not null and uploaded_to_ads = false and created_at <= now()
         and (created_at > $1 or exists (select 1 from cms.ads_recibos r
           where r.transacao='wa-' || id and r.estado in ('processando','confirmado','duplicado')))
         and coalesce(section, '') <> all($2::text[])
       order by created_at desc`,
      [cutoff, SECOES_FORA_DO_ADS],
    ).catch(() => null)
    const whatsapp = selecaoWhatsApp?.rows ?? []

    // Marcos do RD: lidos antes do token para saber se há o que subir. Sem
    // nenhuma das duas ações configurada, nem consulta o banco. Erro aqui
    // (fachada ausente, banco fora) fica só neste lote.
    const acoesRd = MARCOS_RD.map((m) => ({ ...m, destino: process.env[m.env] || null }))
    const pendentesRd = new Map<MarcoRd, MarcoPendente[]>()
    let erroRd: string | null = null
    if (acoesRd.some((a) => a.destino)) {
      try {
        const { rows } = await query<LinhaMarcoRd>(SQL_MARCOS_RD, [corteDaJanelaRd(Date.now())])
        for (const a of acoesRd) {
          if (a.destino) pendentesRd.set(a.marco, selecionarMarcosRd(rows, a.marco))
        }
      } catch {
        erroRd = 'consulta indisponível'
      }
    }
    for (const a of acoesRd) {
      if (!a.destino) {
        console.info(`[cron/upload-ads-conversions] ${a.env} não configurada; "${a.acao}" não sobe`)
      }
    }
    const temRd = [...pendentesRd.values()].some((p) => p.length > 0)

    // Token uma vez só, reaproveitado por todos os lotes.
    let accessToken: string | null = null
    if (leads.length || (whatsapp.length && WA_ACTION) || temRd) {
      const sa = JSON.parse(GOOGLE_SA_JSON) as { client_email: string; private_key: string }
      const jwt = new JWT({
        email: sa.client_email,
        key: sa.private_key,
        scopes: [SCOPE],
        subject: SUBJECT,
        // No Worker, o transporte padrão do Gaxios pode entregar o corpo gzip sem decodificar.
        transporterOptions: { fetchImplementation: fetch },
      })
      try {
        accessToken = (await jwt.authorize()).access_token ?? null
      } catch {
        console.error('[cron/ads] autenticação indisponível')
      }
    }

    /**
     * Um evento da Data Manager API. `quando` é a hora da conversão: a criação
     * do lead ou do clique, ou a data real do marco no RD.
     */
    function evento(row: PendingRow, quando: string | Date, transactionId: string) {
      if (!row.gclid.trim() || row.gclid !== row.gclid.trim()) throw new Error('Clique inválido')
      return {
        // gclid, gbraid e wbraid são campos distintos em AdIdentifiers (referência
        // da Data Manager API). Antes ia tudo como `gclid`, e um clique de iOS
        // (gbraid/wbraid) chegava ao Google no campo errado.
        adIdentifiers: { [tipoDeClique(row.tipo_de_clique)]: row.gclid },
        conversionValue: 1,
        currency: 'BRL',
        eventTimestamp: new Date(quando).toISOString(),
        transactionId,
        eventSource: 'WEB',
        // Consentimento POR EVENTO: a Data Manager API aceita `consent`
        // dentro de cada `Event` e ele vence o do lote ("user-level consent
        // overrides request-level consent"), então não é preciso partir o
        // lote por valor. Antes havia aqui um `CONSENT_GRANTED` fixo no
        // nível do lote — uma afirmação igual para todos, que o site não
        // tinha como sustentar. Agora vem da coluna gravada na captura;
        // o tratamento de linha legada (`null`) e a data em que ele expira
        // estão em `paraDataManager` (`@/lib/adsConsent`).
        consent: {
          adUserData: paraDataManager(row.ads_consent),
          adPersonalization: paraDataManager(row.ads_consent),
        },
      }
    }

    const conta = CUSTOMER
    async function enviar<T>(
      rows: T[],
      destinationId: string,
      criar: (row: T) => EventoDataManager,
      marcar: (confirmados: T[]) => Promise<unknown>,
    ): Promise<BatchResult> {
      if (!rows.length) return { considered: 0, ok: true }
      if (!accessToken) return { considered: rows.length, ok: false, skipped: 'sem token' }
      const destino = {
        operatingAccount: { accountType: 'GOOGLE_ADS', accountId: conta },
        loginAccount: { accountType: 'GOOGLE_ADS', accountId: LOGIN },
        productDestinationId: destinationId,
      }
      const confirmados: T[] = []
      const contagem: NonNullable<BatchResult['contagem']> = {}
      const motivos = new Set<string>()
      let ok = true
      for (const row of rows) {
        let desfecho: Desfecho
        try {
          desfecho = await processarEvento(criar(row), destino, accessToken)
        } catch {
          desfecho = { estado: 'incerto', motivo: 'ERRO_LOCAL_OU_CONSULTA' }
        }
        const { estado, motivo } = desfecho
        contagem[estado] = (contagem[estado] ?? 0) + 1
        if (motivo) motivos.add(motivo)
        if (estado === 'confirmado' || estado === 'duplicado') confirmados.push(row)
        else if (estado !== 'processando') ok = false
      }
      if (confirmados.length) {
        try {
          await marcar(confirmados)
        } catch {
          ok = false
          motivos.add('ERRO_MARCACAO')
        }
      }
      return { considered: rows.length, ok, contagem, motivos: [...motivos] }
    }

    function uploadBatch(
      rows: PendingRow[],
      destinationId: string,
      table: 'cms.leads' | 'cms.whatsapp_clicks',
      prefix: 'lead' | 'wa',
    ): Promise<BatchResult> {
      return enviar(
        rows,
        destinationId,
        (row) => evento(row, row.created_at, `${prefix}-${row.id}`),
        (confirmados) =>
          query(`update ${table} set uploaded_to_ads = true where id = any($1::bigint[])`, [
            confirmados.map((row) => row.id),
          ]),
      )
    }

    const erroLeitura = { ok: false, considered: 0, motivos: ['ERRO_LEITURA'] }
    const leadResult = !selecaoLeads
      ? erroLeitura
      : await uploadBatch(leads, CONV_ACTION, 'cms.leads', 'lead')
    const waResult: BatchResult = !selecaoWhatsApp
      ? erroLeitura
      : WA_ACTION
        ? await uploadBatch(whatsapp, WA_ACTION, 'cms.whatsapp_clicks', 'wa')
        : {
            considered: whatsapp.length,
            ok: true,
            skipped: 'GOOGLE_ADS_WHATSAPP_CONVERSION_ACTION_ID não configurada',
          }

    // Um lote por marco, cada um na sua ação. Erro de rede ou de banco aqui é
    // registrado na resposta deste marco: leads e WhatsApp já foram marcados
    // acima e não podem virar 500 por causa dele.
    const rd: Record<string, BatchResult> = {}
    for (const a of acoesRd) {
      if (!a.destino) {
        rd[a.marco] = { considered: 0, ok: true, skipped: `${a.env} não configurada` }
        continue
      }
      if (erroRd) {
        rd[a.marco] = { considered: 0, ok: false, skipped: `erro ao ler marcos: ${erroRd}` }
        continue
      }
      const pendentes = pendentesRd.get(a.marco) ?? []
      rd[a.marco] = await enviar(
        pendentes,
        a.destino,
        ({ linha, marcoEm }) => evento(linha, marcoEm, `${a.prefixo}-${linha.id}`),
        (confirmados) =>
          query(SQL_REGISTRAR_RD, [
            confirmados.map(({ linha }) => linha.id),
            a.marco,
            confirmados.map(({ marcoEm }) => marcoEm.toISOString()),
          ]),
      )
    }
    const resultado = {
      ok: leadResult.ok && waResult.ok && Object.values(rd).every((r) => r.ok),
      leads: leadResult,
      whatsapp: waResult,
      rd,
    }
    await registrarExecucao(resultado)
    return NextResponse.json(resultado, { status: resultado.ok ? 200 : 502 })
  } catch {
    console.error('[cron/ads] falha de configuração, leitura ou persistência')
    return NextResponse.json({ ok: false, error: 'Falha interna no cron Ads' }, { status: 500 })
  }
}
