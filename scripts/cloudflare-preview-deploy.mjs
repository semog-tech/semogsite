import { spawnSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'

try {
  const ambiente = (await readFile('.open-next/semog-build-environment', 'utf8')).trim()
  if (ambiente !== 'preview') throw new Error('Bundle não é de preview; rode pnpm cf:build')
  for (const args of [
    ['opennextjs-cloudflare', 'populateCache', 'remote'],
    ['wrangler', 'deploy', '.open-next/semog-worker-preview/worker.js', '--no-bundle'],
  ]) {
    const resultado = spawnSync('pnpm', ['exec', ...args], { stdio: 'inherit' })
    if (resultado.error) throw resultado.error
    if (resultado.status !== 0) throw new Error(`${args[0]} falhou (${resultado.status})`)
  }
} catch (erro) {
  console.error(`[Cloudflare preview] ${erro instanceof Error ? erro.message : 'Falha no deploy'}`)
  process.exitCode = 1
}
