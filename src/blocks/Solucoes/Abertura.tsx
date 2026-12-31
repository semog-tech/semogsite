import type { CSSProperties } from 'react'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import type { SolucoesAberturaBlock as Props } from '@/types/blocks'
import { Certo } from './Certo'

/** De onde cada pedido parte, em % do palco, e quanto ele está torto. */
const BAGUNCA = [
  [-4, 46, -11],
  [24, -34, 9],
  [6, 62, 13],
  [30, -26, -8],
  [-6, -58, 10],
  [16, 30, -14],
]

/**
 * Abertura de Soluções: os pedidos do condomínio chegam espalhados e tortos,
 * entram em ordem e são resolvidos um a um. O movimento está em `theme.css`
 * (`.sol-pedidos`); com `prefers-reduced-motion`, aparece a pilha já em ordem.
 */
export function SolucoesAberturaBlock({ headline, text, pedidos, ctas }: Props) {
  return (
    <section className="sol-abre">
      <Container className="sol-abre-grade">
        <div>
          <h1>
            {headline.map((linha) => (
              <span key={linha}>{linha} </span>
            ))}
          </h1>
          <p>{text}</p>
          <div className="sol-abre-acoes">
            {ctas.map((cta) => (
              <Button key={cta.href} href={cta.href} variant={cta.variant}>
                {cta.label}
              </Button>
            ))}
          </div>
        </div>
        <div className="sol-pedidos" aria-hidden="true">
          {pedidos.map((pedido, i) => {
            const [x, y, giro] = BAGUNCA[i % BAGUNCA.length]
            return (
              <p
                key={pedido.assunto}
                style={
                  {
                    '--i': i,
                    '--x': `${x}%`,
                    '--y': `${y * 3}%`,
                    '--g': `${giro}deg`,
                  } as CSSProperties
                }
              >
                <b>{pedido.assunto}</b>
                <span>{pedido.resolvido}</span>
                <Certo />
              </p>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
