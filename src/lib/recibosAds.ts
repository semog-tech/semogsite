import { createHash } from 'node:crypto'
import { z } from 'zod'
import { query } from './db'

const API = 'https://datamanager.googleapis.com/v1/'
const motivo = z.string().regex(/^[A-Z_]{1,120}$/)
const aceite = z.object({
  requestId: z.string().trim().min(1),
  fieldWarnings: z.array(z.object({ reason: motivo })).optional(),
})
const resposta = z.object({
  requestStatusPerDestination: z.tuple([
    z.object({
      destination: z.object({
        productDestinationId: z.string(),
        operatingAccount: z.object({ accountId: z.string(), accountType: z.literal('GOOGLE_ADS') }),
      }),
      requestStatus: z.string(),
      eventsIngestionStatus: z.object({ recordCount: z.string().optional() }).optional(),
      errorInfo: z
        .object({ errorCounts: z.array(z.object({ reason: motivo, recordCount: z.string() })) })
        .optional(),
      warningInfo: z.object({ warningCounts: z.array(z.object({ reason: motivo })) }).optional(),
    }),
  ]),
})
type Estado =
  | 'enviando'
  | 'incerto'
  | 'recusado'
  | 'processando'
  | 'confirmado'
  | 'duplicado'
  | 'erro'
type Registro = {
  estado: Estado
  request_id: string | null
  assinatura: string
  motivo: string | null
  atrasado: boolean
}
type Destino = { operatingAccount: { accountId: string }; productDestinationId: string }
export type Desfecho = { estado: Estado; motivo?: string | null }

// A reserva precede a rede. Timeout, interrupção e resposta perdida nunca
// liberam novo POST automático. Somente recusa explícita permite retentar.
export async function processarEvento(
  evento: { transactionId: string },
  destino: Destino,
  token: string,
): Promise<Desfecho> {
  const body = JSON.stringify({ destinations: [destino], events: [evento] })
  const assinatura = createHash('sha256').update(body).digest('hex')
  const id = evento.transactionId
  const reserva = await query(
    `insert into cms.ads_recibos as r (transacao,assinatura,estado) values ($1,$2,'enviando')
 on conflict (transacao) do update set estado='enviando', atualizado_em=now(), motivo=null
 where r.estado='recusado' and r.assinatura=excluded.assinatura and r.request_id is null
 returning transacao`,
    [id, assinatura],
  )
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
  async function salvar(estado: Estado, requestId: string | null, detalhe: string | null) {
    const gravado = await query(
      `update cms.ads_recibos set estado=$2, request_id=$3, motivo=$4, atualizado_em=now()
  where transacao=$1 and assinatura=$5 and estado in ('enviando','processando')`,
      [id, estado, requestId, detalhe, assinatura],
    )
    if (gravado.rowCount !== 1) throw new Error('Recibo não atualizado')
    return { estado, motivo: detalhe }
  }
  if (reserva.rowCount === 1) {
    try {
      const res = await fetch(`${API}events:ingest`, {
        method: 'POST',
        headers,
        body,
        signal: AbortSignal.timeout(8000),
        redirect: 'error',
      })
      const json: unknown = await res.json()
      if (!res.ok) {
        const codigo = z.object({ error: z.object({ status: motivo }) }).safeParse(json)
        const recusa = codigo.success && [400, 401, 403, 404, 429].includes(res.status)
        return salvar(
          recusa ? 'recusado' : 'incerto',
          null,
          codigo.success ? codigo.data.error.status : `HTTP_${res.status}`,
        )
      }
      const recibo = aceite.safeParse(json)
      if (!recibo.success) return salvar('incerto', null, 'SEM_RECIBO')
      return salvar(
        'processando',
        recibo.data.requestId,
        recibo.data.fieldWarnings?.[0]?.reason ?? null,
      )
    } catch {
      return salvar('incerto', null, 'SEM_RESPOSTA')
    }
  }
  const {
    rows: [r],
  } = await query<Registro>(
    `select estado, request_id, assinatura, motivo, atualizado_em < now()-interval '24 hours' as atrasado
 from cms.ads_recibos where transacao=$1`,
    [id],
  )
  if (!r || r.assinatura !== assinatura)
    return { estado: 'incerto', motivo: 'IDENTIDADE_DIVERGENTE' }
  if (r.estado !== 'processando' || !r.request_id) return { estado: r.estado, motivo: r.motivo }
  // Um evento por recibo: não inferir sucesso por ausência numa lista de
  // índices de erro, nem associar uma resposta parcial a uma linha.
  const res = await fetch(
    `${API}requestStatus:retrieve?requestId=${encodeURIComponent(r.request_id)}`,
    { headers, signal: AbortSignal.timeout(8000), redirect: 'error' },
  )
  if (!res.ok) return { estado: 'incerto', motivo: `STATUS_HTTP_${res.status}` }
  const status = resposta.safeParse(await res.json())
  const d = status.data?.requestStatusPerDestination[0]
  if (
    !d ||
    d.destination.productDestinationId !== destino.productDestinationId ||
    d.destination.operatingAccount.accountId !== destino.operatingAccount.accountId
  )
    return { estado: 'incerto', motivo: 'STATUS_INVALIDO' }
  const erros = d.errorInfo?.errorCounts ?? []
  const aviso = d.warningInfo?.warningCounts[0]?.reason ?? r.motivo
  if (
    d.requestStatus === 'SUCCESS' &&
    d.eventsIngestionStatus?.recordCount === '1' &&
    !erros.length
  )
    return salvar('confirmado', r.request_id, aviso)
  if (d.requestStatus === 'FAILED') {
    const duplicado =
      erros.length === 1 &&
      erros[0].recordCount === '1' &&
      erros[0].reason === 'PROCESSING_ERROR_REASON_DUPLICATE_TRANSACTION_ID'
    return salvar(duplicado ? 'duplicado' : 'erro', r.request_id, erros[0]?.reason ?? 'FAILED')
  }
  if (d.requestStatus === 'PROCESSING' && !r.atrasado && !erros.length)
    return { estado: 'processando' }
  return { estado: 'incerto', motivo: 'STATUS_INCONCLUSIVO' }
}

export async function registrarExecucao(resultado: unknown) {
  await query('insert into cms.ads_execucoes (resultado) values ($1::jsonb)', [
    JSON.stringify(resultado),
  ])
}
