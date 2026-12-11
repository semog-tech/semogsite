import { spawnSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { prepararWorker } from './cloudflare-worker-bundle.mjs'

try {
  await mkdir('.open-next', { recursive: true })
  await writeFile('.open-next/semog-build-environment', 'building-preview\n')
  const resultado = spawnSync('pnpm', ['exec', 'opennextjs-cloudflare', 'build'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      CLOUDFLARE_WORKERS: 'true',
      SITE_ALLOW_INDEX: 'false',
      SITE_API_ATIVO: 'false',
      CRONS_ATIVOS: 'false',
      SEGUNDA_VIA_ATIVA: 'false',
      NEXT_PUBLIC_SENTRY_ENVIRONMENT: 'preview',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
      NEXT_PUBLIC_GA_ID: '',
      NEXT_PUBLIC_RD_TRACKING_SCRIPT_URL: '',
    },
  })
  if (resultado.error) throw resultado.error
  if (resultado.status !== 0) throw new Error(`Build preview falhou (${resultado.status})`)
  await prepararWorker('preview', 'wrangler.jsonc')
} catch (erro) {
  console.error(`[Cloudflare preview] ${erro instanceof Error ? erro.message : 'Falha no build'}`)
  process.exitCode = 1
}
