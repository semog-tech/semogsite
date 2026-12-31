'use client'
import { type CSSProperties, useState } from 'react'
import { Container } from '@/components/ui/Container'
import { Destaque } from '@/components/ui/Destaque'
import type { ServicoComparadorBlock as Props } from '@/types/blocks'

const SIGLAS = [
  ['1.01.003 TX COND ORD', '84.210,00'],
  ['2.03.017 PGTO DIV FORN', '31.480,00'],
  ['2.04.002 ENC SOC FGTS/INSS', '12.905,00'],
  ['2.07.011 MAN CONS ELEV', '6.340,00'],
  ['2.09.001 DESP DIV', '4.118,00'],
  ['3.01.001 TRANSF F RES', '4.210,00'],
]
const GRUPOS = [
  ['Equipe', 44, 'R$ 26.120'],
  ['Contratos', 27, 'R$ 16.040'],
  ['Água e energia', 18, 'R$ 10.553'],
  ['Manutenção', 11, 'R$ 6.340'],
] as const

/** O mesmo mês nos dois balancetes: arrastar a divisória troca um pelo outro. */
export function ServicoComparadorBlock({ title, titleAccent, antes, depois, note }: Props) {
  const [corte, setCorte] = useState(50)
  return (
    <section className="srv-comp">
      <Container>
        <h2 className="text-h2">
          <Destaque texto={title} trecho={titleAccent} />
        </h2>
        <div className="srv-comp-mesa" style={{ '--corte': `${corte}%` } as CSSProperties}>
          <div className="srv-folha srv-folha-comum" aria-hidden="true">
            <b>DEMONSTRATIVO ANALÍTICO</b>
            {SIGLAS.map(([sigla, valor]) => (
              <p key={sigla}>
                {sigla}
                <span>{valor}</span>
              </p>
            ))}
            <p>
              SALDO P/ MÊS SEG<span>25.157,00</span>
            </p>
          </div>
          <div className="srv-folha srv-folha-clara" aria-hidden="true">
            <b>Para onde foi o dinheiro</b>
            {GRUPOS.map(([nome, peso, valor]) => (
              <p key={nome}>
                {nome}
                <span>{valor}</span>
                <i style={{ width: `${peso * 2.2}%` }} />
              </p>
            ))}
            <small>Conferido e assinado pelo conselho</small>
          </div>
          <input
            type="range"
            min={4}
            max={96}
            value={corte}
            aria-label="Comparar o balancete comum com o da Semog"
            aria-valuetext={`${100 - corte}% do balancete da Semog à vista`}
            onChange={(e) => setCorte(Number(e.target.value))}
          />
          <span className="srv-comp-alca" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
            </svg>
          </span>
        </div>
        <div className="srv-comp-diz">
          <p>{antes}</p>
          <p>{depois}</p>
        </div>
        <p className="srv-aviso">{note}</p>
      </Container>
    </section>
  )
}
