'use client'
import { type CSSProperties, Fragment } from 'react'
import { useVitrine } from '@/motion/useVitrine'
import type { SolucoesFilmeBlock } from '@/types/blocks'
import { Certo } from './Certo'
import { Abas, Vista } from './Oficinas'

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

/** Contratos do exemplo. `mes` é a posição da renovação na régua do ano. */
const CONTRATOS = [
  { nome: 'Elevadores', indice: 'IGP-M', mes: 7, renova: '12 de agosto', automatica: true },
  { nome: 'Portaria', indice: 'INPC', mes: 2, renova: '1º de março', automatica: false },
  { nome: 'Jardinagem', indice: 'IPCA', mes: 10, renova: '20 de novembro', automatica: true },
]

function Contratos() {
  const { ref, aberto, abre } = useVitrine(CONTRATOS.length, 3200)
  const c = CONTRATOS[aberto]
  return (
    <div ref={ref} className="nova-cena nova-contratos">
      <Abas nomes={CONTRATOS.map((x) => x.nome)} aberto={aberto} abre={abre} />
      <div className="nova-regua" style={{ '--m': c.mes } as CSSProperties} aria-hidden="true">
        {MESES.map((mes, i) => (
          <span key={mes} data-aqui={i === c.mes || undefined}>
            {mes}
          </span>
        ))}
        <i />
      </div>
      <dl key={c.nome}>
        <div>
          <dt>Reajuste</dt>
          <dd>{c.indice}</dd>
        </div>
        <div>
          <dt>Renova em</dt>
          <dd>{c.renova}</dd>
        </div>
        <div>
          <dt>Renovação automática</dt>
          <dd>{c.automatica ? 'Sim' : 'Não'}</dd>
        </div>
      </dl>
    </div>
  )
}

/** Plano do exemplo, por mês. A de maio é a que as outras etapas acompanham. */
const PLANO: Record<number, string> = {
  1: 'Extintores',
  4: 'Caixa d’água',
  7: 'Para-raios',
  10: 'Caixa d’água',
}

/** Desenho no lugar da foto: a caixa d'água antes e depois da limpeza. */
function CaixaDagua({ limpa }: { limpa: boolean }) {
  return (
    <svg viewBox="0 0 160 110" aria-hidden="true">
      <rect width="160" height="110" fill={limpa ? '#d8ecf7' : '#c3c9d8'} />
      <path d="M36 34h88l-9 58H45z" fill={limpa ? '#3b54be' : '#7d86a3'} />
      <path d="M41 50h78l-6.5 42H47z" fill={limpa ? '#add5eb' : '#8d8a78'} />
      <rect x="30" y="25" width="100" height="11" rx="5" fill={limpa ? '#1b2d70' : '#59617c'} />
      {!limpa && <path d="M52 60h20M82 70h24M58 80h16" stroke="#6b6858" strokeWidth="5" />}
    </svg>
  )
}

function Manutencao() {
  const { ref, aberto, abre } = useVitrine(4, 4200)
  return (
    <div ref={ref} className="nova-cena nova-manutencao">
      <Abas nomes={['Calendário', 'Registro', 'Prestação', 'AGO']} aberto={aberto} abre={abre} />
      <div className="demo-vistas">
        <Vista aberta={aberto === 0}>
          <div className="nova-meses">
            {MESES.map((mes, i) => (
              <span
                key={mes}
                data-marcado={!!PLANO[i] || undefined}
                data-foco={i === 4 || undefined}
              >
                {mes}
                {PLANO[i] && <b>{PLANO[i]}</b>}
              </span>
            ))}
          </div>
        </Vista>

        <Vista aberta={aberto === 1}>
          <h5>Limpeza da caixa d’água</h5>
          <div className="nova-fotos">
            {['Antes', 'Depois'].map((nome, i) => (
              <figure key={nome}>
                <CaixaDagua limpa={i === 1} />
                <figcaption>{nome}</figcaption>
              </figure>
            ))}
          </div>
          <ul className="nova-anexos">
            {['Nota fiscal', 'Contrato'].map((nome) => (
              <li key={nome}>
                <Certo />
                {nome}
              </li>
            ))}
          </ul>
        </Vista>

        <Vista aberta={aberto === 2}>
          <h5>Prestação de maio: manutenções</h5>
          <dl className="nova-prestacao">
            {[
              ['O que foi feito', 'Limpeza da caixa d’água'],
              ['Quando', '14 de maio'],
              ['Junto do lançamento', 'Fotos, nota fiscal e contrato'],
            ].map(([rotulo, valor]) => (
              <Fragment key={rotulo}>
                <dt>{rotulo}</dt>
                <dd>{valor}</dd>
              </Fragment>
            ))}
          </dl>
        </Vista>

        <Vista aberta={aberto === 3}>
          <div className="nova-ago">
            <h5>O que foi feito no ano</h5>
            <ul>
              {Object.entries(PLANO).map(([mes, nome]) => (
                <li key={mes}>
                  <Certo />
                  {nome}
                  <span>{MESES[Number(mes)]}</span>
                </li>
              ))}
            </ul>
          </div>
        </Vista>
      </div>
    </div>
  )
}

const CENAS = { contratos: Contratos, manutencao: Manutencao }

/** O que ainda vai ser lançado. Separado das demonstrações do que já funciona. */
export function Novidades({ title, items, note }: NonNullable<SolucoesFilmeBlock['novidades']>) {
  return (
    <div className="sol-novas">
      <h3>{title}</h3>
      {items.map((item) => {
        const Cena = CENAS[item.cena]
        return (
          <article key={item.cena}>
            <div>
              <h4>{item.title}</h4>
              <p>{item.text}</p>
            </div>
            <Cena />
          </article>
        )
      })}
      <p className="sol-nota">{note}</p>
    </div>
  )
}
