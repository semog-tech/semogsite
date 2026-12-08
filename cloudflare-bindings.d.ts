// Bindings adicionais ao contexto do OpenNext. Tipos de Workers são importados
// nos arquivos do servidor para não substituir DOM/Node do Next e do Vitest.
interface CloudflareEnv {
  HYPERDRIVE?: { connectionString: string }
  CRON_SECRET?: string
  CRONS_ATIVOS?: string
}
