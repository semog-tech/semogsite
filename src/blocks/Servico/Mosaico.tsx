import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import { AoVer } from '@/motion/AoVer'
import type { ServicoMosaicoBlock as Props } from '@/types/blocks'

/** Tudo o que entra, em blocos de cor que se encaixam. */
export function ServicoMosaicoBlock({ title, titleAccent, items }: Props) {
  return (
    <section className="srv-mosaico sec-light">
      <Container>
        <h2 className="text-h2">
          <Destaque texto={title} trecho={titleAccent} variant="brand" />
        </h2>
        <AoVer as="ul">
          {items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </AoVer>
      </Container>
    </section>
  )
}
