import { describe, expect, it } from 'vitest'
import { CITY_LANDINGS } from '@/data/cityLandings'

/**
 * Concordância dos nomes de lugar: o artigo já saiu trocado no título da unidade
 * ("todo o Paraíba") e na pergunta do FAQ ("toda a Grande Recife").
 */
describe('concordância do estado e da região nas landings', () => {
  it('o texto da cidade concorda com o gênero do estado', () => {
    expect(CITY_LANDINGS.recife.localContext).toContain('todo Pernambuco')
    expect(CITY_LANDINGS['joao-pessoa'].localContext).toContain('toda a Paraíba')
    expect(CITY_LANDINGS.belem.localContext).toContain('todo o Pará')
  })

  it('a pergunta do FAQ concorda com o gênero da região', () => {
    const perguntas = (slug: string) => CITY_LANDINGS[slug].faq.map((f) => f.question)
    expect(perguntas('recife')).toContain('Vocês atendem todo o Grande Recife?')
    expect(perguntas('belem')).toContain('Vocês atendem toda a Grande Belém?')
  })
})
