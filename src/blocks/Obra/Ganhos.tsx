import { ImageMedia } from '@/components/Media/ImageMedia'
import { Destaque } from '@/components/ui/Destaque'
import { AoVer } from '@/motion/AoVer'
import type { ObraGanhosBlock as Props } from '@/types/blocks'

/** O que a incorporadora ganha: um ganho grande sobre foto, dois ao lado, e as cidades. */
export function ObraGanhosBlock({ title, titleAccent, image, principal, items, cidades }: Props) {
  return (
    <section className="ganhos">
      <h2>
        <Destaque texto={title} trecho={titleAccent} variant="brand" />
      </h2>
      <div className="ganhos-grade">
        <AoVer as="article" className="ganhos-principal">
          <ImageMedia
            resource={typeof image === 'number' ? null : image}
            fill
            sizes="(max-width: 900px) 100vw, 700px"
          />
          <div>
            <h3>{principal.title}</h3>
            <p>{principal.text}</p>
          </div>
        </AoVer>
        {items.map((item) => (
          <article key={item.title} className="ganhos-item">
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
      <div className="ganhos-pracas">
        <div>
          <h3>{cidades.title}</h3>
          <p>{cidades.text}</p>
        </div>
        <AoVer as="ul">
          {cidades.fotos.map((c) => (
            <li key={c.nome}>
              <ImageMedia
                resource={typeof c.image === 'number' ? null : c.image}
                fill
                sizes="(max-width: 900px) 50vw, 300px"
              />
              <span>{c.nome}</span>
            </li>
          ))}
        </AoVer>
      </div>
    </section>
  )
}
