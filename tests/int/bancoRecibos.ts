/** Reserva atômica e recibo compartilhados pelas chamadas sucessivas do handler. */
export function bancoRecibos() {
  const dados = new Map<
    string,
    { assinatura: string; estado: string; request_id?: string; motivo?: string }
  >()
  return {
    dados,
    query(sql: string, params: string[]) {
      if (sql.startsWith('insert into cms.ads_execucoes')) return { rowCount: 1 }
      const [id, valor, request_id, motivo] = params ?? []
      const atual = dados.get(id)
      if (sql.startsWith('insert into cms.ads_recibos')) {
        if (atual && (atual.estado !== 'recusado' || atual.assinatura !== valor))
          return { rowCount: 0 }
        dados.set(id, { assinatura: valor, estado: 'enviando' })
        return { rowCount: 1 }
      }
      if (sql.startsWith('select estado')) return { rows: [atual] }
      if (sql.startsWith('update cms.ads_recibos') && atual) {
        dados.set(id, { ...atual, estado: valor, request_id, motivo })
        return { rowCount: 1 }
      }
    },
  }
}
export function statusAds(
  acao = '999',
  requestStatus = 'SUCCESS',
  extra: Record<string, unknown> = {},
) {
  return Response.json({
    requestStatusPerDestination: [
      {
        destination: {
          productDestinationId: acao,
          operatingAccount: { accountType: 'GOOGLE_ADS', accountId: '4445556666' },
        },
        requestStatus,
        eventsIngestionStatus: { recordCount: '1' },
        ...extra,
      },
    ],
  })
}
