import { withSentry } from '@sentry/nextjs/cloudflare'
import type { ExecutionContext, ScheduledController } from '@cloudflare/workers-types'
import handler from '#opennext-worker'
import { ocultarChaveMarketing } from './src/lib/rdMarketing/sentry'
import { executarCron } from './src/lib/cloudflareCron'

export { DOQueueHandler } from '#opennext-worker'

export default withSentry(
  () => ({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    enabled: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
    environment: process.env.SENTRY_ENVIRONMENT,
    tracesSampleRate: 0.1,
    beforeSend: ocultarChaveMarketing,
    beforeSendTransaction: ocultarChaveMarketing,
    beforeSendSpan: ocultarChaveMarketing,
  }),
  {
    fetch: handler.fetch,
    async scheduled(event: ScheduledController, env: CloudflareEnv, ctx: ExecutionContext) {
      await executarCron(event.cron, env, (request) => handler.fetch(request, env, ctx))
    },
  },
)
