import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import type { ServicoRiscadoBlock as Props } from '@/types/blocks'

/** O que vem junto com a compra de um sistema, riscado conforme a página rola (só CSS). */
export function ServicoRiscadoBlock({ title, items, end, endAccent, text }: Props) {
  return (
    <section className="srv-risco">
      <Container>
        <h2>{title}</h2>
        <ul>
          {items.map((item) => (
            <li key={item}>
              <s>{item}</s>
            </li>
          ))}
        </ul>
        <p className="srv-risco-fim">
          <Destaque texto={end} trecho={endAccent} variant="brand" />
        </p>
        <p>{text}</p>
      </Container>
    </section>
  )
}
