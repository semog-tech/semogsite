import { spawnSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

function executar(args) {
  const resultado = spawnSync('pnpm', ['exec', ...args], { stdio: 'inherit' })
  if (resultado.error) throw resultado.error
  if (resultado.status !== 0) throw new Error(`${args[0]} falhou (${resultado.status})`)
}

/** Injeta e publica os mapas do arquivo exato que o Wrangler vai executar. */
export async function prepararWorker(ambiente, config) {
  if (!['preview', 'production'].includes(ambiente)) throw new Error('Ambiente desconhecido')
  if (ambiente === 'production' && !process.env.SENTRY_AUTH_TOKEN?.trim()) {
    throw new Error('SENTRY_AUTH_TOKEN obrigatório para os mapas de produção')
  }
  const destino = path.resolve(`.open-next/semog-worker-${ambiente}`)
  executar(['wrangler', 'deploy', '--dry-run', '--outdir', destino, '-c', config])
  const mapa = JSON.parse(await readFile(path.join(destino, 'worker.js.map'), 'utf8'))
  if (!mapa.sources.some((fonte) => fonte.includes('src/lib/db.ts'))) {
    throw new Error('Mapa final perdeu os fontes do servidor; conferir patch OpenNext')
  }
  executar(['sentry-cli', 'sourcemaps', 'inject', destino])
  if (process.env.SENTRY_AUTH_TOKEN?.trim()) {
    executar([
      'sentry-cli',
      'sourcemaps',
      'upload',
      '--org',
      'semog',
      '--project',
      'semogsite',
      '--validate',
      '--wait',
      destino,
    ])
  } else {
    console.info('[Cloudflare] Mapas gerados; upload Sentry não configurado neste build local.')
  }
  await writeFile('.open-next/semog-build-environment', `${ambiente}\n`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  try {
    await prepararWorker(process.argv[2], 'wrangler.jsonc')
  } catch (erro) {
    console.error(`[Cloudflare] ${erro instanceof Error ? erro.message : 'Falha no bundle'}`)
    process.exitCode = 1
  }
}
