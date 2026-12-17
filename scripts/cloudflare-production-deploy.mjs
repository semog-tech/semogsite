import { spawnSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

try {
  const modo = process.argv[2]
  if (!['--stage', '--activate', '--update'].includes(modo)) {
    throw new Error('Escolha --stage, --activate (corte) ou --update (produção já ativa)')
  }
  if (modo === '--update') {
    if (process.env.CLOUDFLARE_PRODUCTION_ENABLED !== 'true') {
      throw new Error('CLOUDFLARE_PRODUCTION_ENABLED deve estar true para atualizar produção')
    }
    const resposta = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/workers/domains`,
      { headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` } },
    )
    if (!resposta.ok) throw new Error('Não foi possível conferir domínios de produção')
    const catalogo = await resposta.json()
    if (
      !catalogo.success ||
      !['semog.com.br', 'www.semog.com.br'].every((hostname) =>
        catalogo.result.some(
          (domain) => domain.hostname === hostname && domain.service === 'semogsite',
        ),
      )
    ) {
      throw new Error('Produção não está no Worker; atualização não pode refazer o corte')
    }
  }
  if (modo === '--activate') {
    const guarda = spawnSync('gh', ['variable', 'get', 'CLOUDFLARE_PRODUCTION_ENABLED'], {
      encoding: 'utf8',
    })
    if (guarda.error || guarda.status !== 0 || guarda.stdout.trim() !== 'true') {
      throw new Error(
        'CLOUDFLARE_PRODUCTION_ENABLED deve estar true no repositório antes de alterar DNS',
      )
    }
  }
  const ambiente = (await readFile('.open-next/semog-build-environment', 'utf8')).trim()
  if (ambiente !== 'production') throw new Error('Bundle não é de produção; refaça o build')
  const config = JSON.parse(await readFile('.generated/wrangler.production.json', 'utf8'))
  if (config.name !== 'semogsite') throw new Error('Configuração não é do semogsite de produção')
  const ativo = modo !== '--stage'
  config.vars.CRONS_ATIVOS = ativo ? 'true' : 'false'
  // Atualizações nunca declaram domínios: só o corte manual pode alterar DNS.
  config.routes =
    modo === '--activate'
      ? ['semog.com.br', 'www.semog.com.br'].map((pattern) => ({ pattern, custom_domain: true }))
      : []
  config.triggers = { crons: ativo ? ['0 */6 * * *'] : [] }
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
    const resultado = spawnSync('pnpm', ['exec', ...args], {
      stdio: 'inherit',
      env: {
        ...process.env,
        // populateCache cria um proxy local só para ler vars. Ele não consulta
        // Postgres; não fornecer credencial real à emulação do Hyperdrive.
        CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE:
          'postgres://cache:cache@127.0.0.1:1/cache',
      },
    })
    if (resultado.error) throw resultado.error
    if (resultado.status !== 0) throw new Error(`${args[0]} falhou (${resultado.status})`)
  }
} catch (erro) {
  console.error(`[Cloudflare produção] ${erro instanceof Error ? erro.message : 'Falha no deploy'}`)
  process.exitCode = 1
}
