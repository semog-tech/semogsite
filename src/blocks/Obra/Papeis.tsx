import { Destaque } from '@/components/ui/Destaque'
import { AoVer } from '@/motion/AoVer'
import type { ObraPapeisBlock as Props } from '@/types/blocks'
import { Certo } from '../Solucoes/Certo'

/**
 * Quem faz o quê: duas colunas fixas, a construtora sempre à esquerda e a Semog
 * sempre à direita, com uma linha por fase. Também no celular as duas ficam lado
 * a lado, porque a comparação é o conteúdo.
 */
export function ObraPapeisBlock({ title, titleAccent, text, lados, fases, note, convite }: Props) {
  return (
    <section className="papeis" id="quem-faz-o-que">
      <div className="papeis-abre">
        <h2>
          <Destaque texto={title} trecho={titleAccent} />
        </h2>
        <p>{text}</p>
      </div>

      <div className="papeis-quadro">
        <div className="papeis-topo" aria-hidden="true">
          <p className="papeis-dela">
            Sua construtora
            <span>{lados.construtora}</span>
          </p>
          <p className="papeis-nossa">
            Semog
            <span>{lados.semog}</span>
          </p>
        </div>
        {fases.map((f) => (
          <AoVer key={f.nome} className="papeis-fase">
            <div className="papeis-quando">
              <h3>{f.nome}</h3>
              {f.nota && <p>{f.nota}</p>}
            </div>
            <Lado classe="papeis-dela" quem="Sua construtora" itens={f.construtora} />
            <Lado classe="papeis-nossa" quem="Semog" itens={f.semog} />
          </AoVer>
        ))}
      </div>

      <div className="papeis-fim">
        <p>{note}</p>
        {/* Página estática fora do Next: `<a>` comum, não `Link`. */}
        <a className="convite" href={convite.href}>
          {convite.label}
        </a>
      </div>
    </section>
  )
}

function Lado({ classe, quem, itens }: { classe: string; quem: string; itens: string[] }) {
  return (
    <div className={classe}>
      <h4 className="sr-only">{quem}</h4>
      <ul>
        {itens.map((item) => (
          <li key={item}>
            <Certo />
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
