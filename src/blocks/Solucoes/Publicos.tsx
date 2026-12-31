import { ImageMedia } from '@/components/Media/ImageMedia'
import { Destaque } from '@/components/ui/Destaque'
import type { SolucoesPublicosBlock as Props } from '@/types/blocks'

/** Para quem a Semog trabalha: três tipos de condomínio sobre uma foto só. */
export function SolucoesPublicosBlock({ title, titleAccent, image, items, convite }: Props) {
  return (
    <section className="publicos">
      <div className="publicos-foto" aria-hidden="true">
        <ImageMedia resource={typeof image === 'number' ? null : image} fill sizes="100vw" />
      </div>
      <h2 className="text-h2">
        <Destaque texto={title} trecho={titleAccent} />
      </h2>
      <div className="publicos-grade">
        {items.map((item) => (
          <article key={item.anchor} id={item.anchor}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <ul>
              {item.lista.map((linha) => (
                <li key={linha}>{linha}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      {/* Página estática fora do Next: `<a>` comum, não `Link`. */}
      {convite && (
        <a className="convite" href={convite.href}>
          {convite.label}
        </a>
      )}
    </section>
  )
}
