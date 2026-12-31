'use client'
import { type CSSProperties, type ReactNode, useState } from 'react'
import { AoVer } from '@/motion/AoVer'
import { useVitrine } from '@/motion/useVitrine'
import { Certo } from './Certo'

/**
 * Demonstrações do Semog One em que o visitante mexe. Todas usam dado fictício,
 * avisado no rodapé da seção, e nada sai do navegador.
 */

/** Botões que escolhem a vista da demonstração. */
export function Abas({
  nomes,
  aberto,
  abre,
  className = 'demo-abas',
}: {
  nomes: string[]
  aberto: number
  abre: (i: number) => void
  className?: string
}) {
  return (
    <div className={className}>
      {nomes.map((nome, i) => (
        <button key={nome} type="button" aria-pressed={i === aberto} onClick={() => abre(i)}>
          {nome}
        </button>
      ))}
    </div>
  )
}

export function Vista({ aberta, children }: { aberta: boolean; children: ReactNode }) {
  return (
    <div className="demo-vista" aria-hidden={!aberta} data-fase={aberta ? 'atual' : 'vem'}>
      {children}
    </div>
  )
}

/** Quanto cada grupo pesa na despesa do exemplo, em %. Soma 100. */
const GRUPOS = [
  { nome: 'Equipe', peso: 42, inicial: 6 },
  { nome: 'Contratos', peso: 24, inicial: 4 },
  { nome: 'Água e energia', peso: 20, inicial: 8 },
  { nome: 'Manutenção', peso: 14, inicial: 0 },
]
/** Taxa atual das unidades do exemplo, em centavos. */
const UNIDADES = [
  { nome: 'Apto 101', centavos: 62_000 },
  { nome: 'Apto 502', centavos: 78_000 },
  { nome: 'Cobertura', centavos: 118_000 },
]
const ACHADOS = [
  ['Atas do ano', 'Pintura da fachada aprovada'],
  ['Despesas extraordinárias', 'Troca do portão, em 6 parcelas'],
  ['Manutenções não realizadas', 'Limpeza da caixa d’água'],
  ['Despesas atípicas', 'Conta de água acima da média'],
]
const CONTRATOS = [
  ['Portaria', 92],
  ['Limpeza', 64],
  ['Elevadores', 40],
  ['Jardim', 18],
] as const

const porcento = (n: number) => `${n > 0 ? '+' : ''}${n.toLocaleString('pt-BR')}%`
const reais = (centavos: number) =>
  (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export function Previsao() {
  const [vista, setVista] = useState(0)
  const [ajustes, setAjustes] = useState(GRUPOS.map((g) => g.inicial))
  const taxa = Math.round(GRUPOS.reduce((soma, g, i) => soma + g.peso * ajustes[i], 0) / 10) / 10
  const unidades = UNIDADES.map((u) => ({
    nome: u.nome,
    valor: reais(Math.round(u.centavos * (1 + taxa / 100))),
  }))

  return (
    <div className="demo">
      <Abas
        nomes={['A IA analisa', 'O síndico simula', 'A assembleia vê']}
        aberto={vista}
        abre={setVista}
      />
      <div className="demo-vistas">
        <Vista aberta={vista === 0}>
          <AoVer className="demo-ia">
            {ACHADOS.map(([fonte, achado], i) => (
              <div key={fonte} style={{ '--i': i } as CSSProperties}>
                <b>{fonte}</b>
                <span>{achado}</span>
              </div>
            ))}
            <p>A equipe da Semog confere antes de entrar na previsão.</p>
          </AoVer>
        </Vista>

        <Vista aberta={vista === 1}>
          <div className="demo-prev">
            <output className="demo-taxa" aria-live="polite">
              <span>Taxa do ano que vem</span>
              <b>{porcento(taxa)}</b>
            </output>
            <div className="demo-unidades">
              {unidades.map((u) => (
                <p key={u.nome}>
                  {u.nome}
                  <b>{u.valor}</b>
                </p>
              ))}
            </div>
            {GRUPOS.map((g, i) => (
              <label key={g.nome}>
                <span>{g.nome}</span>
                <input
                  type="range"
                  min={-10}
                  max={20}
                  value={ajustes[i]}
                  aria-valuetext={porcento(ajustes[i])}
                  style={{ '--v': `${((ajustes[i] + 10) / 30) * 100}%` } as CSSProperties}
                  onChange={(e) => {
                    const valor = Number(e.target.value)
                    setAjustes((antes) => antes.map((v, n) => (n === i ? valor : v)))
                  }}
                />
                <b>{porcento(ajustes[i])}</b>
              </label>
            ))}
          </div>
        </Vista>

        <Vista aberta={vista === 2}>
          <Telao ajustes={ajustes} taxa={taxa} unidades={unidades} />
        </Vista>
      </div>
    </div>
  )
}

/** A apresentação da assembleia, com os números que a simulação deixou. */
function Telao({
  ajustes,
  taxa,
  unidades,
}: {
  ajustes: number[]
  taxa: number
  unidades: { nome: string; valor: string }[]
}) {
  const { ref, aberto, abre } = useVitrine(3, 3400)
  const fase = (i: number) => (i === aberto ? 'atual' : 'vem')
  return (
    <div ref={ref}>
      <div className="demo-telao">
        <div className="demo-slide" data-fase={fase(0)} aria-hidden={aberto !== 0}>
          <h4>Contratos do condomínio</h4>
          {CONTRATOS.map(([nome, largura]) => (
            <p key={nome}>
              <span>{nome}</span>
              <i style={{ width: `${largura}%` }} />
            </p>
          ))}
        </div>
        <div className="demo-slide" data-fase={fase(1)} aria-hidden={aberto !== 1}>
          <h4>Para onde vai a taxa</h4>
          {GRUPOS.map((g, i) => (
            <p key={g.nome}>
              <span>{g.nome}</span>
              <i style={{ width: `${g.peso * 2}%` }} />
              <b>{porcento(ajustes[i])}</b>
            </p>
          ))}
        </div>
        <div
          className="demo-slide demo-slide-unidades"
          data-fase={fase(2)}
          aria-hidden={aberto !== 2}
        >
          <h4>Taxa por unidade: {porcento(taxa)}</h4>
          {unidades.map((u) => (
            <p key={u.nome}>
              <span>{u.nome}</span>
              <b>{u.valor}</b>
            </p>
          ))}
        </div>
      </div>
      <Abas
        className="demo-passa"
        nomes={['Contratos', 'Gastos', 'Por unidade']}
        aberto={aberto}
        abre={abre}
      />
    </div>
  )
}

const LANCAMENTOS = [
  { nome: 'Conta de energia', grupo: 'Consumo', papel: 'Fatura e comprovante', altura: 74 },
  { nome: 'Manutenção do elevador', grupo: 'Contratos', papel: 'Nota fiscal', altura: 58 },
  { nome: 'Material de limpeza', grupo: 'Consumo', papel: 'Cupom fiscal', altura: 36 },
  { nome: 'Folha da equipe', grupo: 'Equipe', papel: 'Recibos assinados', altura: 92 },
]

function Comprovantes() {
  const { ref, aberto, abre } = useVitrine(LANCAMENTOS.length, 2600)
  return (
    <div ref={ref} className="demo-contas">
      <div className="demo-lista">
        {LANCAMENTOS.map((l, i) => (
          <button key={l.nome} type="button" aria-pressed={i === aberto} onClick={() => abre(i)}>
            <i style={{ height: `${l.altura}%` }} aria-hidden="true" />
            <span>
              <b>{l.nome}</b>
              {l.grupo}
            </span>
          </button>
        ))}
      </div>
      <div className="demo-papeis" aria-live="polite">
        {LANCAMENTOS.map((l, i) => (
          <div
            key={l.nome}
            className="demo-papel"
            aria-hidden={i !== aberto}
            data-fase={i === aberto ? 'atual' : 'vem'}
          >
            <b>{l.papel}</b>
            <span>{l.nome}</span>
            <i />
            <i />
            <i />
            <em>
              <Certo />
              Anexado ao lançamento
            </em>
          </div>
        ))}
      </div>
    </div>
  )
}

const LEITURAS = [
  ['Água acima do normal', 'O consumo subiu 12% em relação ao mês passado.'],
  ['Maior despesa do mês', 'O contrato do elevador, por causa do reajuste anual.'],
  ['Fundo de reserva', 'Cresceu pelo terceiro mês seguido.'],
]
const CAMINHO = [
  ['Auditoria', 'Conferida pela Semog antes de publicar'],
  ['Versão 1', 'Publicada para o condomínio'],
  ['Versão 2', 'Comprovante incluído, com o motivo registrado'],
  ['Parecer do conselho', 'Assinado na própria prestação'],
]

export function Contas() {
  const [vista, setVista] = useState(0)
  return (
    <div className="demo">
      <Abas
        nomes={['Resumo do mês', 'Comprovantes', 'Auditoria e parecer']}
        aberto={vista}
        abre={setVista}
      />
      <div className="demo-vistas">
        <Vista aberta={vista === 0}>
          <div className="demo-resumo">
            <div className="demo-meses" aria-hidden="true">
              {[52, 60, 48, 66, 71, 88].map((altura, i) => (
                <i key={altura} style={{ height: `${altura}%`, '--i': i } as CSSProperties} />
              ))}
            </div>
            <ul className="demo-leituras">
              {LEITURAS.map(([titulo, texto], i) => (
                <li key={titulo} style={{ '--i': i } as CSSProperties}>
                  <b>{titulo}</b>
                  {texto}
                </li>
              ))}
            </ul>
          </div>
        </Vista>
        <Vista aberta={vista === 1}>
          <Comprovantes />
        </Vista>
        <Vista aberta={vista === 2}>
          <ol className="demo-versoes">
            {CAMINHO.map(([etapa, texto], i) => (
              <li key={etapa} style={{ '--i': i } as CSSProperties}>
                <Certo />
                <div>
                  <b>{etapa}</b>
                  <span>{texto}</span>
                </div>
              </li>
            ))}
          </ol>
        </Vista>
      </div>
    </div>
  )
}

const RECADOS = [
  {
    nome: 'Boleto',
    titulo: 'O boleto do condomínio chegou',
    texto: 'Vence dia 10. O código de barras está logo abaixo.',
    acao: 'Copiar código',
  },
  {
    nome: 'Convocação',
    titulo: 'Assembleia na quinta, às 19h',
    texto: 'Pauta: reforma da fachada. A convocação completa está no link.',
    acao: 'Ver convocação',
  },
  {
    nome: 'Ata',
    titulo: 'A ata já está disponível',
    texto: 'A reforma da fachada foi aprovada. Leia o documento assinado.',
    acao: 'Abrir ata',
  },
  {
    nome: 'Assinatura',
    titulo: 'Falta a sua assinatura',
    texto: 'O contrato de manutenção está pronto para assinar no portal da Semog.',
    acao: 'Assinar agora',
  },
]

export function Recados() {
  const { ref, aberto, abre } = useVitrine(RECADOS.length, 3000)
  return (
    <div ref={ref} className="demo demo-zap">
      <Abas nomes={RECADOS.map((r) => r.nome)} aberto={aberto} abre={abre} />
      <AoVer className="demo-conversa">
        {RECADOS.map((r, i) => (
          <div
            key={r.nome}
            className="demo-balao"
            aria-hidden={i !== aberto}
            data-fase={i === aberto ? 'atual' : i < aberto ? 'passou' : 'vem'}
          >
            <b>{r.titulo}</b>
            <p>{r.texto}</p>
            <span>{r.acao}</span>
          </div>
        ))}
      </AoVer>
    </div>
  )
}
