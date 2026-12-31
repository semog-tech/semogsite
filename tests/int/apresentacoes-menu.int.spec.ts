import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { site } from '../../content/site'

/** As apresentações são HTML puro e não leem `content/site.ts`: o menu é uma cópia. */
describe('menu das apresentações', () => {
  for (const publico of ['condominios', 'construtoras']) {
    it(`${publico}: tem os mesmos links do menu do site`, () => {
      const html = readFileSync(`public/apresentacoes-comerciais/${publico}.html`, 'utf8')
      const nav = new DOMParser().parseFromString(html, 'text/html').querySelector('header.nav')
      const links = [...(nav?.querySelectorAll('.nav-links a') ?? [])].map((a) => ({
        label: a.textContent?.trim(),
        href: a.getAttribute('href'),
      }))
      expect(links).toEqual(site.header.navItems.map(({ label, href }) => ({ label, href })))
      for (const { href } of [site.header.cta, site.header.clientArea]) {
        expect(nav?.querySelector(`a[href="${href}"]`)).not.toBeNull()
      }
    })
  }
})
