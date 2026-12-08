/** Horários UTC, idênticos aos da Vercel. Preview não processa fila de produção. */
const ROTAS: Record<string, string> = {
  '0 6 * * *': '/api/cron/upload-ads-conversions',
  '15 * * * *': '/api/cron/push-crm-leads',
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
  await resposta.text()
  if (!resposta.ok) throw new Error(`Cron ${rota} falhou: HTTP ${resposta.status}`)
}
