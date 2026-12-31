import type { CSSProperties } from 'react'
import { Destaque } from '@/components/ui/Destaque'
import { Counter } from '@/motion/Counter'
import type { StatsBlock } from '@/types/blocks'
import { BRAZIL_MAP } from './brazil-map-data'

/** Na mesma projeção de `brazil-map-data`; `lado` e `dy` posicionam o nome. */
const CIDADES = [
  { nome: 'Belém', x: 642.3, y: 174.9, dy: 7, lado: 'dir' },
  { nome: 'João Pessoa', x: 986, y: 322.2, dy: -3, lado: 'dir' },
  { nome: 'Campina Grande', x: 960.4, y: 325.2, dy: 7, lado: 'esq' },
  { nome: 'Recife', x: 985.6, y: 346.4, dy: 20, lado: 'dir' },
] as const

type Item = NonNullable<StatsBlock['items']>[number]

function Valor({ item }: { item: Item }) {
  return (
    <span className="num-valor">
      {item.prefix}
      <Counter value={item.value} />
      {item.suffix && <small>{item.suffix}</small>}
    </span>
  )
}

/**
 * `stats` com `variant: 'mapa'`: o primeiro número em destaque ao lado do mapa
 * aproximado do Norte e Nordeste, e os outros numa fileira embaixo.
 */
export function StatsMapa({ title, titleAccent, items }: StatsBlock) {
  const [principal, ...demais] = items ?? []
  if (!principal) return null
  return (
    <section className="sec-light numeros">
      <div className="num-palco">
        <div className="num-diz">
          {title && (
            <h2 className="text-h2">
              <Destaque texto={title} trecho={titleAccent} variant="brand" />
            </h2>
          )}
          <p className="num-principal">
            <Valor item={principal} />
            <strong>{principal.label}</strong>
            {principal.detail}
          </p>
        </div>
        <svg
          className="num-mapa"
          viewBox="400 30 805 530"
          role="img"
          aria-label="Mapa com as Unidades da Semog: Belém, João Pessoa, Campina Grande e Recife"
          data-brazil-map=""
        >
          {BRAZIL_MAP.states.map((s) => (
            <path key={s.sigla} className={s.on ? 'uf on' : 'uf'} d={s.d} />
          ))}
          {CIDADES.map((c, i) => (
            <g
              key={c.nome}
              transform={`translate(${c.x},${c.y})`}
              style={{ '--i': i } as CSSProperties}
            >
              <circle className="onda" r={9} />
              <circle className="ponto" r={6} />
              <text
                x={c.lado === 'dir' ? 17 : -17}
                y={c.dy}
                textAnchor={c.lado === 'dir' ? 'start' : 'end'}
              >
                {c.nome}
              </text>
            </g>
          ))}
        </svg>
        <ul className="num-fila">
          {demais.map((item) => (
            <li key={item.id ?? item.label}>
              <Valor item={item} />
              <strong>{item.label}</strong>
              {item.detail}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
