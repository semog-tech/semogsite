import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import type { SolucoesServicosBlock as Props } from '@/types/blocks'

/** Lista dos serviços em letra grande; cada linha acende ao passar pela tela. */
export function SolucoesServicosBlock({ title, titleAccent, items }: Props) {
  return (
    <section className="sec-light sol-serv">
      <Container>
        <h2 className="text-h2">
          <Destaque texto={title} trecho={titleAccent} variant="brand" />
        </h2>
        <ul>
          {items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
