import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { SelfServeBlock } from '@/blocks/SelfServe/Component'
import { ATRIBUTO_CAMINHO } from '@/lib/triagem'
import { contato } from '../../content/pages/contato'

/**
 * Os atalhos de cliente ficaram meses apontando para `#`. E o de WhatsApp
 * precisa do caminho `cliente`: sem ele o clique vira lead no Google Ads.
 */
describe('atalhos de cliente no /contato', () => {
  const bloco = contato.layout.find((b) => b.blockType === 'selfServe')
  if (bloco?.blockType !== 'selfServe') throw new Error('bloco de atalhos ausente')

  it('todo atalho leva a algum lugar', () => {
    const { container } = render(<SelfServeBlock {...bloco} />)
    const links = [...container.querySelectorAll('li a')]
    expect(links).toHaveLength(6)
    for (const link of links) expect(link.getAttribute('href')).toMatch(/^(https:\/\/|\/\w)/)
  })

  it('o de WhatsApp é de cliente e não leva número na mensagem', () => {
    const { container } = render(<SelfServeBlock {...bloco} />)
    const zaps = [...container.querySelectorAll('a[href*="wa.me"]')]
    expect(zaps).toHaveLength(4)
    for (const zap of zaps) {
      expect(zap.getAttribute(ATRIBUTO_CAMINHO)).toBe('cliente')
      const texto = new URL(zap.getAttribute('href') ?? '').searchParams.get('text')
      expect(texto).toMatch(/^Olá! Sou cliente/)
      expect(texto).not.toMatch(/\d/)
    }
  })
})
