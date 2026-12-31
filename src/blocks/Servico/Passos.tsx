import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import { AoVer } from '@/motion/AoVer'
import type { ServicoPassosBlock as Props } from '@/types/blocks'

/** Passos em linha, com o visual da troca de administradora das landings (`.cid-troca`). */
export function ServicoPassosBlock({ title, titleAccent, items }: Props) {
  return (
    <section className="cid-troca">
      <Container>
        <h2 className="text-h2">
          <Destaque texto={title} trecho={titleAccent} />
        </h2>
        <AoVer as="ol">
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
