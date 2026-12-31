import { ImageMedia } from '@/components/Media/ImageMedia'
import { Destaque } from '@/components/ui/Destaque'
import type { TimelineBlock } from '@/types/blocks'
import { CenaChat, CenaContas, CenaOne } from './Cenas'
import { Palco } from './Palco'

/**
 * `timeline` com `variant: 'palco'`: um marco por vez, em tela cheia, com ano,
 * foto e texto. Datas em `docs/design/cronologia-confirmada-semog.md`.
 */
export function HistoriaBlock({ title, titleAccent, items }: TimelineBlock) {
  return (
    <section className="sec-light hist-sec" id="historia">
      {title && (
        <h2 className="hist-titulo text-h2">
          <Destaque texto={title} trecho={titleAccent} variant="brand" />
        </h2>
      )}
      <Palco anos={items.map((item) => Number(item.date))}>
        <ol className="hist-marcos">
          {items.map((item) => (
            <li key={item.id ?? item.date} className="hist-marco">
              <div className="hist-foto">
                {item.cena === 'chat' && <CenaChat />}
                {item.cena === 'contas' && <CenaContas />}
                {item.cena === 'one' && <CenaOne />}
                {item.image && typeof item.image === 'object' && (
                  <ImageMedia
                    resource={item.image}
                    fill
                    sizes="(max-width: 900px) 100vw, 60vw"
                    style={{ objectPosition: item.foco ?? undefined }}
                  />
                )}
              </div>
              <div className="hist-diz">
                <p className="hist-data">{item.date}</p>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Palco>
    </section>
  )
}
