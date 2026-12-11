// Bindings adicionais ao contexto do OpenNext. Tipos de Workers são importados
// nos arquivos do servidor para não substituir DOM/Node do Next e do Vitest.
interface CloudflareEnv {
  ASSETS: { fetch(request: Request): Promise<Response> }
  HYPERDRIVE?: { connectionString: string }
  CRON_SECRET?: string
  CRONS_ATIVOS?: string
}
