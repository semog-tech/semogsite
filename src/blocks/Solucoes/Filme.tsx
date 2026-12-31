'use client'
import { type CSSProperties, useRef } from 'react'
import { Setas } from '@/components/ui/Setas'
import { usePassos } from '@/motion/usePassos'
import type { SolucoesFilmeBlock } from '@/types/blocks'

const PASSOS = 6
/** A unidade que o filme acompanha de perto no passo do link: 302. */
const FOCO = 9
/** Votos do exemplo, na ordem em que as unidades aparecem. Dado fictício. */
const VOTOS = [
  { nome: 'A favor', total: 22 },
  { nome: 'Contra', total: 4 },
  { nome: 'Abstenção', total: 2 },
]
const TOTAL = 28

/** Embaralha as unidades para os votos não saírem em ordem de porta. */
const ordem = (i: number) => (i * 11 + 5) % TOTAL

/** Posição do centro (em % do palco, a partir do meio), escala e luz. */
type Lugar = { x: number; y: number; s: number; o: number }

function lugarDaUnidade(i: number, passo: number): Lugar {
  if (passo === 0) return { x: 0, y: 0, s: 0.2, o: 0 }
  // Convocação entregue: as unidades em quatro colunas, à direita da mensagem.
  if (passo === 1) return { x: 3 + (i % 4) * 11.4, y: -34 + Math.floor(i / 4) * 11.4, s: 1, o: 1 }
  // O link: só a unidade acompanhada fica, ao lado da página de votação.
  if (passo === 2)
    return i === FOCO ? { x: -33, y: 0, s: 2.1, o: 1 } : { x: -33, y: 0, s: 0.2, o: 0 }
  // Votação: cada unidade vai para a fila do seu voto.
  const n = ordem(i)
  if (passo === 3) {
    if (n < 22) return { x: -42 + (n % 11) * 8.4, y: -21 + Math.floor(n / 11) * 8.6, s: 0.72, o: 1 }
    if (n < 26) return { x: -42 + (n - 22) * 8.4, y: 12, s: 0.72, o: 1 }
    return { x: -42 + (n - 26) * 8.4, y: 36, s: 0.72, o: 1 }
  }
  // Ata: todas caem na linha do resultado e viram texto.
  return { x: -24 + (n % 14) * 3.6, y: 4 + (n % 2) * 5, s: 0.16, o: 0 }
}

/**
 * O "filme" do Semog One: uma assembleia inteira numa cena só. As 28 unidades
 * recebem a convocação, entram pelo link, votam, e os votos viram a frase da ata, que é assinada.
 * Ilustração com dado fictício, escondida do leitor de tela: os textos dos
 * passos contam a mesma história.
 */
export function Filme({ passos }: { passos: SolucoesFilmeBlock['passos'] }) {
  const ref = useRef<HTMLDivElement>(null)
  const { atual, rola, vaiPara } = usePassos(ref, PASSOS)
  // Sem rolagem guiada, a cena fica no desfecho.
  const passo = rola ? atual : PASSOS - 1

  return (
    <div ref={ref} className="filme">
      <div className="filme-palco">
        <ol className="filme-textos">
          {passos.map((p, i) => (
            <li
              key={p.title}
              data-fase={rola ? (i < atual ? 'passou' : i === atual ? 'atual' : 'vem') : undefined}
            >
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ol>

        <div className="filme-cena" data-passo={passo} aria-hidden="true">
          <div className="filme-folha filme-convoca">
            <strong>Convocação</strong>
            <p>Assembleia geral extraordinária</p>
            <dl>
              <dt>Quando</dt>
              <dd>Quinta, às 19h</dd>
              <dt>Onde</dt>
              <dd>Salão e pelo celular</dd>
              <dt>Pauta</dt>
              <dd>Reforma da fachada</dd>
            </dl>
            <span className="filme-assinada">Assinada pelo síndico</span>
          </div>

          <div className="filme-recado">
            <strong>Convocação de assembleia</strong>
            <span>Quinta, às 19h. Pauta: reforma da fachada.</span>
          </div>

          <div className="filme-link">
            <small>Página da assembleia</small>
            <strong>Confirme seu e-mail</strong>
            <span>Digite o código que você recebeu.</span>
            <p>
              {[...'482915'].map((n, i) => (
                <b key={n} style={{ '--i': i } as CSSProperties}>
                  <i>{n}</i>
                </b>
              ))}
            </p>
            <em>Unidade 302 pronta para votar</em>
          </div>

          <ul className="filme-diario">
            {[
              ['302', 'votou a favor'],
              ['704', 'votou contra'],
              ['103', 'se absteve'],
            ].map(([un, voto], i) => (
              <li key={un} style={{ '--i': i } as CSSProperties}>
                <b>{un}</b> {voto}
              </li>
            ))}
          </ul>

          {VOTOS.map((v, i) => (
            <p key={v.nome} className="filme-voto" style={{ '--i': i } as CSSProperties}>
              <span>{v.nome}</span>
              <b>{v.total}</b>
            </p>
          ))}

          <div className="filme-folha filme-ata">
            <strong>Ata da assembleia</strong>
            <p>Colocada em votação, a reforma da fachada foi</p>
            <p className="filme-trava">
              <span>aprovada com 22 votos a favor, 4 contra e 2 abstenções.</span>
            </p>
            <p>Nada mais havendo a tratar, a assembleia foi encerrada.</p>
            <div className="filme-rubricas">
              {[
                [
                  'Presidente da mesa',
                  'M6 34c10-24 18-28 20-20s-12 22-6 22 14-24 20-22-4 18 4 18 10-14 16-14 2 12 10 12 14-6 24-10',
                ],
                [
                  'Secretário da mesa',
                  'M8 12c10-6 26-6 24 4S14 32 12 36M20 8c-2 12-6 22-8 30M34 28c6-8 12-8 10-1s4 6 9-2 8-4 6 2 6 5 12-3 30-6 38-8',
                ],
              ].map(([quem, traco]) => (
                <div key={quem}>
                  <svg viewBox="0 0 104 44" fill="none" stroke="currentColor" aria-hidden="true">
                    <path d={traco} pathLength={1} strokeWidth="2.4" strokeLinecap="round" />
                  </svg>
                  <small>{quem}</small>
                </div>
              ))}
            </div>
            <span className="filme-assinada">Assinada</span>
          </div>

          {Array.from({ length: TOTAL }, (_, i) => {
            const { x, y, s, o } = lugarDaUnidade(i, passo)
            const porta = `${Math.floor(i / 4) + 1}0${(i % 4) + 1}`
            return (
              <i
                key={porta}
                className="filme-un"
                data-voto={
                  passo === 3 ? (ordem(i) < 22 ? 'sim' : ordem(i) < 26 ? 'nao' : 'abs') : undefined
                }
                style={
                  {
                    '--n': passo === 1 ? i : ordem(i),
                    opacity: o,
                    transform: `translate(-50%, -50%) translate(${x}cqw, ${y}cqw) scale(${s})`,
                  } as CSSProperties
                }
              >
                {porta}
              </i>
            )
          })}
        </div>

        <Setas atual={atual} total={PASSOS} nome="passo" vaiPara={vaiPara} />
      </div>
    </div>
  )
}
