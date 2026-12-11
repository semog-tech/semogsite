import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const ambiente = {
  NODE_ENV: 'test' as const,
  PATH: process.env.PATH,
  CF_PRODUCTION_HYPERDRIVE_ID: '11111111111111111111111111111111',
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: '0xchave-sintetica',
  NEXT_PUBLIC_GA_ID: 'G-SINTETICO',
  NEXT_PUBLIC_RD_TRACKING_SCRIPT_URL:
    'https://d335luupugsy2.cloudfront.net/js/loader-scripts/sintetico-loader.js',
  NEXT_PUBLIC_SENTRY_DSN: 'https://sintetico@o1.ingest.sentry.io/1',
  SENTRY_AUTH_TOKEN: 'token-sintetico',
  SENTRY_RELEASE: 'release-sintetica',
  CRM_PROVIDER: 'rdstation',
  SEGUNDA_VIA_ATIVA: 'false',
}

function validar(overrides: Record<string, string>) {
  return spawnSync(process.execPath, ['scripts/cloudflare-production.mjs', '--validate'], {
    env: { ...ambiente, ...overrides },
    encoding: 'utf8',
  })
}

describe('portão do build Cloudflare de produção', () => {
  it('recusa atualização sem variável habilitada antes de qualquer chamada remota', () => {
    const resultado = spawnSync(
      process.execPath,
      ['scripts/cloudflare-production-deploy.mjs', '--update'],
      { env: { NODE_ENV: 'test', PATH: '' }, encoding: 'utf8' },
    )
    expect(resultado.status).toBe(1)
    expect(resultado.stderr).toContain('CLOUDFLARE_PRODUCTION_ENABLED')
  })
  it('recusa ativação sem autorização remota antes de ler o bundle ou publicar', () => {
    const pasta = mkdtempSync(join(tmpdir(), 'semogsite-gh-'))
    const chamada = join(pasta, 'chamada')
    writeFileSync(
      join(pasta, 'gh'),
      '#!/bin/sh\nprintf "%s\\n" "$*" > "$GH_CHAMADA"\nprintf "false\\n"\n',
      { mode: 0o700 },
    )
    try {
      const resultado = spawnSync(
        process.execPath,
        ['scripts/cloudflare-production-deploy.mjs', '--activate'],
        { env: { NODE_ENV: 'test', PATH: pasta, GH_CHAMADA: chamada }, encoding: 'utf8' },
      )
      expect(resultado.status).toBe(1)
      expect(resultado.stderr).toContain('CLOUDFLARE_PRODUCTION_ENABLED')
      expect(readFileSync(chamada, 'utf8').trim()).toBe(
        'variable get CLOUDFLARE_PRODUCTION_ENABLED',
      )
    } finally {
      rmSync(pasta, { recursive: true, force: true })
    }
  })
  it('valida entradas sem publicar, construir ou carregar clientes externos', () => {
    expect(validar({}).status).toBe(0)
  })

  it.each(['', '   ', '[SENSITIVE]'])('recusa credencial de build %j', (valor) => {
    const resultado = validar({ SENTRY_AUTH_TOKEN: valor })
    expect(resultado.status).toBe(1)
    expect(resultado.stderr).toContain('SENTRY_AUTH_TOKEN')
    expect(resultado.stderr).not.toContain('token-sintetico')
  })

  it('recusa Turnstile oficial de teste e Hyperdrive fictício vazio', () => {
    expect(validar({ NEXT_PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA' }).status).toBe(1)
    expect(
      validar({ CF_PRODUCTION_HYPERDRIVE_ID: '00000000000000000000000000000000' }).status,
    ).toBe(1)
  })
})
