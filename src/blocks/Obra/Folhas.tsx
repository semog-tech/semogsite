import type { CSSProperties } from 'react'
import { Certo } from '../Solucoes/Certo'

const passo = (i: number) => ({ '--i': i }) as CSSProperties

const CUSTOS = [
  ['Equipe', 88],
  ['Contratos', 56],
  ['Água e energia', 48],
  ['Manutenção', 34],
] as const
const REGRAS = [
  ['Áreas comuns', 'Reserva e horários'],
  ['Garagem', 'Vagas por unidade'],
  ['Mudanças e obras', 'Dias permitidos'],
  ['Animais', 'Convivência'],
]
const PAUTA = ['Instalação do condomínio', 'Eleição do síndico', 'Previsão orçamentária']
const PRONTO = [
  ['Portaria', 'Equipe a postos'],
  ['Limpeza', 'Rotina definida'],
  ['Áreas comuns', 'Em operação'],
  ['Moradores', 'Cadastro feito'],
]
const MESES = [...'JFMAMJJASOND'].map((letra, mes) => ({ letra, mes }))
/** Meses com serviço marcado, por item. Exemplo. */
const PLANO: [string, number[]][] = [
  ['Elevadores', [0, 2, 4, 6, 8, 10]],
  ['Bombas', [1, 5, 9]],
  ['Jardim', [0, 3, 6, 9]],
  ['Fachada', [7]],
]

/** O que cada etapa entrega, na ordem das etapas. Exemplos com dado fictício. */
export const FOLHAS = [
  <div key="previsao" className="folha">
    <strong>Previsão orçamentária</strong>
    {CUSTOS.map(([nome, peso], i) => (
      <p key={nome} className="folha-custo" style={passo(i)}>
        {nome}
        <i style={{ width: `${peso}%` }} />
      </p>
    ))}
    <p className="folha-taxa">
      Taxa estimada por unidade
      <b>R$ 680,00</b>
    </p>
  </div>,

  <div key="convencao" className="folha">
    <strong>Convenção e regimento</strong>
    {REGRAS.map(([nome, regra], i) => (
      <p key={nome} className="folha-regra folha-entra" style={passo(i)}>
        <b>{nome}</b>
        {regra}
      </p>
    ))}
    <span className="folha-selo">Pronta para registro</span>
  </div>,

  <div key="ata" className="folha">
    <strong>Ata da assembleia</strong>
    {PAUTA.map((item, i) => (
      <p key={item} className="folha-pauta folha-entra" style={passo(i)}>
        <Certo />
        {item}
      </p>
    ))}
    <svg className="folha-rubrica" viewBox="0 0 130 44" fill="none" aria-hidden="true">
      <path
        pathLength={1}
        d="M6 34c10-24 18-28 20-20s-12 22-6 22 14-24 20-22-4 18 4 18 10-14 16-14 2 12 10 12 14-6 24-10"
      />
    </svg>
    <small>Presidente da mesa</small>
  </div>,

  <div key="pronto" className="folha-tiles">
    {PRONTO.map(([nome, estado], i) => (
      <p key={nome} className="folha-entra" style={passo(i)}>
        <Certo />
        <b>{nome}</b>
        {estado}
      </p>
    ))}
  </div>,

  <div key="plano" className="folha folha-plano">
    <strong>Manutenção do ano</strong>
    <p className="folha-meses">
      {MESES.map(({ letra, mes }) => (
        <span key={mes}>{letra}</span>
      ))}
    </p>
    {PLANO.map(([nome, meses], i) => (
      <div key={nome} className="folha-entra" style={passo(i)}>
        {nome}
        <p className="folha-meses">
          {MESES.map(({ mes }) => (
            <i key={mes} data-tem={meses.includes(mes) || undefined} />
          ))}
        </p>
      </div>
    ))}
  </div>,
]
