import { describe, expect, it } from 'vitest'
import { pages } from '@/../content/pages'

const ESPERADAS = [
  'home',
  'semog',
  'solucoes',
  'administracao-de-condominios',
  'incorporadoras',
  'blog',
  'contato',
  'proposta',
  'eventos',
  'privacidade',
  'termos',
]

describe('content/pages', () => {
  it('tem todas as páginas do catch-all', () => {
    for (const slug of ESPERADAS) expect(pages[slug], slug).toBeDefined()
  })

  it('cada página tem slug batendo com a chave e um layout array', () => {
    for (const [slug, page] of Object.entries(pages)) {
      expect(page.slug).toBe(slug)
      expect(Array.isArray(page.layout)).toBe(true)
    }
  })

  it('a home começa com um hero e leva ao formulário', () => {
    const tipos = pages.home.layout.map((b) => b.blockType)
    expect(tipos[0]).toBe('hero')
    expect(tipos).toContain('propostaBand')
  })

  it('nenhuma página cita produto aposentado', () => {
    expect(JSON.stringify(pages)).not.toMatch(/Semog Garante|"\/garante|"\/black-friday/)
  })
})
