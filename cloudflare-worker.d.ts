import type { ExecutionContext } from '@cloudflare/workers-types'

// Fronteira de tipos do bundle gerado. O Wrangler resolve o alias para o JS
// real; o tsc não deve inferir os megabytes gerados pelo adaptador como fonte.
declare const handler: {
  fetch(request: Request, env: CloudflareEnv, ctx: ExecutionContext): Promise<Response>
}
export default handler
export declare class DOQueueHandler {
  fetch(request: Request): Promise<Response>
}
