import { spawnSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

try {
  const modo = process.argv[2]
  if (!['--stage', '--activate'].includes(modo)) {
    throw new Error('Escolha --stage (sem domínios/crons) ou --activate (corte/produção)')
  }
  const ambiente = (await readFile('.open-next/semog-build-environment', 'utf8')).trim()
  if (ambiente !== 'production') throw new Error('Bundle não é de produção; refaça o build')
  const config = JSON.parse(await readFile('.generated/wrangler.production.json', 'utf8'))
  if (config.name !== 'semogsite') throw new Error('Configuração não é do semogsite de produção')
  const ativo = modo === '--activate'
  config.vars.CRONS_ATIVOS = ativo ? 'true' : 'false'
  config.routes = ativo
    ? ['semog.com.br', 'www.semog.com.br'].map((pattern) => ({ pattern, custom_domain: true }))
    : []
  config.triggers = { crons: ativo ? ['0 6 * * *'] : [] }
  const destino = path.resolve('.generated/wrangler.production.deploy.json')
  await writeFile(destino, `${JSON.stringify(config, null, 2)}\n`)
  for (const args of [
    ['opennextjs-cloudflare', 'populateCache', 'remote', '-c', destino],
    [
      'wrangler',
      'deploy',
      '.open-next/semog-worker-production/worker.js',
      '--no-bundle',
      '-c',
      destino,
    ],
  ]) {
    const resultado = spawnSync('pnpm', ['exec', ...args], { stdio: 'inherit' })
    if (resultado.error) throw resultado.error
    if (resultado.status !== 0) throw new Error(`${args[0]} falhou (${resultado.status})`)
  }
} catch (erro) {
  console.error(`[Cloudflare produção] ${erro instanceof Error ? erro.message : 'Falha no deploy'}`)
  process.exitCode = 1
}
