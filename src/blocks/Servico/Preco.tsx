'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import type { ServicoPrecoBlock as Props } from '@/types/blocks'

/** Quanto custa, e o que perguntar a qualquer administradora. A lista marcada fica só na tela. */
export function ServicoPrecoBlock({ title, titleAccent, text, cta, listTitle, items }: Props) {
  const [marcadas, setMarcadas] = useState<string[]>([])
  return (
    <section className="srv-preco">
      <Container className="srv-preco-grade">
        <div>
          <h2 className="text-h2">
            <Destaque texto={title} trecho={titleAccent} />
          </h2>
          <p>{text}</p>
          <Button href={cta.href} variant="white">
            {cta.label}
          </Button>
        </div>
        {/* Sem <fieldset>/<legend>: o Safari desenha a legenda fora da caixa. */}
        {/* biome-ignore lint/a11y/useSemanticElements: ver o comentário acima */}
        <div role="group" aria-labelledby="srv-lista-titulo" className="srv-lista">
          <h3 id="srv-lista-titulo">{listTitle}</h3>
          {items.map((item) => (
            <label key={item}>
              <input
                type="checkbox"
                checked={marcadas.includes(item)}
                onChange={(e) =>
                  setMarcadas((antes) =>
                    e.target.checked ? [...antes, item] : antes.filter((m) => m !== item),
                  )
                }
              />
              {item}
            </label>
          ))}
          <p aria-live="polite">
            {marcadas.length} de {items.length} respondidas
          </p>
        </div>
      </Container>
    </section>
  )
}
