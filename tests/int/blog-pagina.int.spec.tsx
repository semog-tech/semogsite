import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Grade } from '@/blocks/BlogList/Grade'
import { paraCartao } from '@/components/blog/Cartao'
import { ancora, subtitulos } from '@/lib/ancoras'
import { getAllPosts } from '@/lib/blog'
import { linhasDaGrade } from '@/lib/gradeDoBlog'

describe('grade do blog', () => {
  it('fecha todas as linhas sem deixar cartão sozinho', () => {
    for (let total = 2; total <= 40; total++) {
      const linhas = linhasDaGrade(total)
      expect(
        linhas.reduce((a, b) => a + b, 0),
        `${total} cartões`,
      ).toBe(total)
      expect(linhas.every((n) => n === 2 || n === 3)).toBe(true)
    }
    expect(linhasDaGrade(1)).toEqual([1])
  })

  it('o filtro esconde, mas mantém o link de todos os artigos no HTML', () => {
    const posts = getAllPosts().map(paraCartao)
    const { container } = render(
      <Grade posts={posts} assuntos={[{ slug: 'financas', title: 'Finanças' }]} />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Finanças' }))
    const visiveis = [...container.querySelectorAll('.posts > li:not([hidden])')]
    expect(visiveis).toHaveLength(posts.filter((p) => p.category === 'financas').length)
    expect(container.querySelectorAll('.posts a')).toHaveLength(posts.length)
  })
})

describe('índice do artigo', () => {
  it('gera âncora sem acento, pontuação nem número no começo', () => {
    expect(ancora('1. Reserva com antecedência e critério')).toBe(
      'reserva-com-antecedencia-e-criterio',
    )
  })

  it('cada artigo tem subtítulos em texto puro e âncoras únicas', () => {
    for (const post of getAllPosts()) {
      const itens = subtitulos(post.body)
      expect(itens.length, post.slug).toBeGreaterThan(0)
      expect(new Set(itens.map((i) => i.id)).size, post.slug).toBe(itens.length)
      for (const { titulo } of itens) expect(titulo, post.slug).not.toMatch(/[*_`[\]]/)
    }
  })
})
