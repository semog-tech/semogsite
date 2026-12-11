/** Horário UTC do Ads. Retry RD foi aposentado; preview não processa produção. */
const ROTAS: Record<string, string> = {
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
  if (!resposta.ok) throw new Error(`Cron ${rota} falhou: HTTP ${resposta.status}`)
  // Ads pode responder HTTP 200 com ok:false quando um lote falha. O
  // agendador precisa registrar essa falha e preservar o retry persistente.
  const resultado: unknown = JSON.parse(corpo)
  if (
    !resultado ||
    typeof resultado !== 'object' ||
    !('ok' in resultado) ||
    resultado.ok !== true
  ) {
    throw new Error(`Cron ${rota} não confirmou o processamento`)
  }
}
