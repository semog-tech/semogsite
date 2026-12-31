import { Destaque } from '@/components/ui/Destaque'
import { Seguir } from '@/components/ui/Seguir'
import type { SolucoesFilmeBlock as Props } from '@/types/blocks'
import { Filme } from './Filme'
import { Novidades } from './Novidades'
import { Contas, Previsao, Recados } from './Oficinas'

const OFICINAS = { previsao: Previsao, contas: Contas, recados: Recados }

/** Semog One em Soluções: o filme da assembleia e as demonstrações de mexer. */
export function SolucoesFilmeBlock({
  title,
  titleAccent,
  text,
  passos,
  oficinas,
  note,
  novidades,
}: Props) {
  return (
    <section className="sol-one" id="semog-one">
      <span id="tecnologia" />
      <div className="sol-one-abre">
        <h2>
          <Destaque texto={title} trecho={titleAccent} />
        </h2>
        <p>{text}</p>
      </div>
      <Filme passos={passos} />
      <div className="oficinas">
        {oficinas.map((o) => {
          const Demo = OFICINAS[o.demo]
          return (
            <article key={o.demo} id={o.anchor} className={`oficina oficina-${o.demo}`}>
              <div className="oficina-diz">
                <h3>{o.title}</h3>
                <p>{o.text}</p>
                {o.dica && <p className="oficina-dica">{o.dica}</p>}
                {o.link && <Seguir {...o.link} />}
              </div>
              <Demo />
            </article>
          )
        })}
        <p className="sol-nota">{note}</p>
      </div>
      {novidades && <Novidades {...novidades} />}
    </section>
  )
}
