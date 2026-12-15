import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = resolve('public/apresentacoes-comerciais')

describe('pacote público das apresentações', () => {
  it('publica somente as entradas, arte aprovada, PDFs e fontes licenciadas', async () => {
    expect((await readdir(root)).sort()).toEqual(
      [
        'condominios.html',
        'construtoras.html',
        'site.css',
        'site.js',
        'cenas.js',
        'semog-condominios.pdf',
        'semog-construtoras.pdf',
        'webfonts',
      ].sort(),
    )
    expect((await readdir(resolve(root, 'webfonts'))).sort()).toEqual(
      [
        'Inter-LICENSE.txt',
        'Saira-OFL.txt',
        'Inter-Regular.woff2',
        'Inter-Medium.woff2',
        'Inter-SemiBold.woff2',
        'Saira-Light.woff2',
        'Saira-Regular.woff2',
        'Saira-Medium.woff2',
      ].sort(),
    )
  })

  it('mantém scripts locais sem tags nem referências ao diretório de origem', async () => {
    for (const name of ['condominios.html', 'construtoras.html', 'site.css', 'site.js']) {
      const content = await readFile(resolve(root, name), 'utf8')
      expect(content).not.toMatch(/\.\.\/|googletagmanager|rdstation|clarity\.ms/)
      expect(content).not.toContain('{{')
    }
  })
})
