import { spawnSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { prepararWorker } from './cloudflare-worker-bundle.mjs'

// Prepara somente o build. Domínios, secrets e crons exigem o roteiro do corte.
const obrigatorias = [
  'CF_PRODUCTION_HYPERDRIVE_ID',
  'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
  'NEXT_PUBLIC_GA_ID',
  'NEXT_PUBLIC_RD_TRACKING_SCRIPT_URL',
  'NEXT_PUBLIC_SENTRY_DSN',
  'SENTRY_AUTH_TOKEN',
  'SENTRY_RELEASE',
  'SEGUNDA_VIA_ATIVA',
]

try {
  for (const nome of obrigatorias) {
    if (!process.env[nome]?.trim() || process.env[nome] === '[SENSITIVE]') {
      throw new Error(`${nome} deve ser fornecida pelo ambiente seguro`)
    }
  }
  if (!/^(?!0{32}$)[a-f0-9]{32}$/i.test(process.env.CF_PRODUCTION_HYPERDRIVE_ID)) {
    throw new Error('CF_PRODUCTION_HYPERDRIVE_ID inválido')
  }
  if (!/^0x[A-Za-z0-9_-]+$/.test(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)) {
    throw new Error('NEXT_PUBLIC_TURNSTILE_SITE_KEY deve ser uma chave real')
  }
  if (!/^G-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GA_ID)) {
    throw new Error('NEXT_PUBLIC_GA_ID inválido')
  }
  if (
    !/^https:\/\/d335luupugsy2\.cloudfront\.net\/js\/loader-scripts\/[a-zA-Z0-9-]+-loader\.js$/.test(
      process.env.NEXT_PUBLIC_RD_TRACKING_SCRIPT_URL,
    )
  ) {
    throw new Error('NEXT_PUBLIC_RD_TRACKING_SCRIPT_URL inválida')
  }
  const dsn = new URL(process.env.NEXT_PUBLIC_SENTRY_DSN)
  if (dsn.protocol !== 'https:' || !dsn.hostname.endsWith('.sentry.io') || !dsn.username) {
    throw new Error('NEXT_PUBLIC_SENTRY_DSN inválido')
  }
  if (!['true', 'false'].includes(process.env.SEGUNDA_VIA_ATIVA)) {
    throw new Error('SEGUNDA_VIA_ATIVA deve ser true ou false')
  }
  if (process.argv.includes('--validate')) {
    console.info(
      'Configuração de build válida; recursos e secrets remotos ainda exigem conferência.',
    )
  } else {
    // Invalida qualquer bundle anterior antes de iniciar um build de outro ambiente.
    await mkdir('.open-next', { recursive: true })
    await writeFile('.open-next/semog-build-environment', 'building-production\n')
    const config = JSON.parse(await readFile('wrangler.jsonc', 'utf8'))
    config.name = 'semogsite'
    config.main = path.resolve('worker.ts')
    config.alias['#opennext-worker'] = path.resolve('.open-next/worker.js')
    config.assets.directory = path.resolve('.open-next/assets')
    config.workers_dev = false
    config.services[0].service = 'semogsite'
    config.r2_buckets[0].bucket_name = 'semogsite-production-cache'
    config.hyperdrive = [{ binding: 'HYPERDRIVE', id: process.env.CF_PRODUCTION_HYPERDRIVE_ID }]
    config.vars = {
      CLOUDFLARE_WORKERS: 'true',
      SENTRY_ENVIRONMENT: 'production',
      SITE_ALLOW_INDEX: 'true',
      SITE_API_ATIVO: 'false',
      CRONS_ATIVOS: 'false',
      SEGUNDA_VIA_ATIVA: process.env.SEGUNDA_VIA_ATIVA,
    }
    const destino = path.resolve('.generated/wrangler.production.json')
    await mkdir(path.dirname(destino), { recursive: true })
    await writeFile(destino, `${JSON.stringify(config, null, 2)}\n`)
    const resultado = spawnSync('pnpm', ['exec', 'opennextjs-cloudflare', 'build', '-c', destino], {
      stdio: 'inherit',
      env: {
        ...process.env,
        CLOUDFLARE_WORKERS: 'true',
        SITE_ALLOW_INDEX: 'true',
        SITE_API_ATIVO: 'false',
        SENTRY_ENVIRONMENT: 'production',
        NEXT_PUBLIC_SENTRY_ENVIRONMENT: 'production',
        NEXT_PUBLIC_SITE_URL: 'https://www.semog.com.br',
      },
    })
    if (resultado.error) throw resultado.error
    process.exitCode = resultado.status ?? 1
    if (resultado.status === 0) {
      await prepararWorker('production', destino)
    }
  }
} catch (erro) {
  console.error(`[Cloudflare produção] ${erro instanceof Error ? erro.message : 'Falha no build'}`)
  process.exitCode = 1
}
