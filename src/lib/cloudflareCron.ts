/** Horário UTC do Ads. Retry RD foi aposentado; preview não processa produção. */
const ROTAS: Record<string, string> = {
  '0 */6 * * *': '/api/cron/upload-ads-conversions',
  // Transição: o trigger anterior pode alcançar o Worker novo.
  '0 6 * * *': '/api/cron/upload-ads-conversions',
}

export async function executarCron(
  cron: string,
  env: { CRONS_ATIVOS?: string; CRON_SECRET?: string },
  fetchDoNext: (request: Request) => Promise<Response>,
): Promise<void> {
  if (env.CRONS_ATIVOS !== 'true') {
    console.info('[cron] agendamento desativado neste ambiente')
    return
  }
  const rota = ROTAS[cron]
  if (!rota) throw new Error('Cron desconhecido')
  if (!env.CRON_SECRET) throw new Error('CRON_SECRET obrigatório para executar cron')
  // Handler interno: não atravessa DNS nem depende de domínio/Vercel/DigitalOcean.
  const resposta = await fetchDoNext(
    new Request(`https://cron.internal${rota}`, {
      headers: { authorization: `Bearer ${env.CRON_SECRET}` },
    }),
  )
  // Consumir o corpo também propaga falha de streaming e completa o handler.
  const corpo = await resposta.text()
  let resultado: unknown
  try {
    resultado = JSON.parse(corpo)
  } catch {
    throw new Error(`Cron ${rota} falhou: HTTP ${resposta.status}, resposta inválida`)
  }
  const objeto = (v: unknown): Record<string, unknown> =>
    v !== null && typeof v === 'object' ? Object.fromEntries(Object.entries(v)) : {}
  const dados = objeto(resultado)
  const rd = objeto(dados.rd)
  const lotes = {
    leads: dados.leads,
    whatsapp: dados.whatsapp,
    proposta_enviada: rd.proposta_enviada,
    ganho: rd.ganho,
  }
  const falhas = Object.entries(lotes)
    .filter(([, lote]) => objeto(lote).ok !== true)
    .map(([nome]) => nome)
  if (!resposta.ok || dados.ok !== true || falhas.length) {
    throw new Error(
      `Cron ${rota} não confirmou o processamento: HTTP ${resposta.status}, lotes: ${falhas.join(', ') || 'global'}`,
    )
  }
}
