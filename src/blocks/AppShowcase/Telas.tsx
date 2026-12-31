'use client'
import type { CSSProperties, ReactNode } from 'react'
import { useVitrine } from '@/motion/useVitrine'
import type { AppShowcaseBlock } from '@/types/blocks'

/**
 * Telas do Aplicativo Semog redesenhadas em código, a partir das telas reais do
 * app: ficam nítidas em qualquer tamanho e não carregam dado de ninguém. O
 * celular é decorativo; quem lê a página usa a lista ao lado, que troca a tela.
 */
type Feature = NonNullable<AppShowcaseBlock['features']>[number]
type Tela = NonNullable<Feature['tela']>

const TRACOS = {
  casa: 'M4 11 12 4l8 7v9H4zM9.5 20v-6h5v6',
  caixa: 'm4 8 8-4 8 4v8l-8 4-8-4zm0 0 8 4 8-4M12 12v8',
  agenda: 'M4 6h16v14H4zM4 10.5h16M8 3.5v4M16 3.5v4',
  lista: 'M6 3.5h12v17H6zM9 8.5h6M9 12h6M9 15.5h4',
  celular: 'M7 3h10v18H7zM11 18h2',
  aviso: 'M4 10v4h3l9 4.5v-13L7 10zM19 10v4',
  pessoas:
    'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5M16 5.5a3 3 0 0 1 0 5.5M17 14c2 .5 3.5 2.5 3.5 5',
  ferramenta: 'm5 19 7-7M14 4a5 5 0 0 0-2 7l1 1a5 5 0 0 0 7-2l-3 1-3-3z',
  rosto:
    'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM7.5 17c.5-2 2.5-3 4.5-3s4 1 4.5 3',
  carta: 'M3.5 6h17v12h-17zm0 0 8.5 7 8.5-7',
  documento:
    'M3.5 6h17v12h-17zM7 14.5c.5-1.5 3.5-1.5 4 0M9 11.5a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6zM14 10h4M14 13.5h4',
  seta: 'm9 5 7 7-7 7',
  volta: 'm15 5-7 7 7 7',
}

function Icone({ nome }: { nome: keyof typeof TRACOS }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d={TRACOS[nome]} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Capa() {
  return (
    <header className="apt-capa">
      <span>9:41</span>
      <b>Residencial Exemplo</b>
      <small>Apto 204</small>
      <i>AP</i>
    </header>
  )
}

function Barra({ titulo }: { titulo: string }) {
  return (
    <header className="apt-barra">
      <span>9:41</span>
      <b>
        <Icone nome="volta" />
        {titulo}
      </b>
    </header>
  )
}

function Atalhos({ itens }: { itens: [keyof typeof TRACOS, string][] }) {
  return (
    <div className="apt-atalhos">
      {itens.map(([icone, nome]) => (
        <p key={nome}>
          <Icone nome={icone} />
          {nome}
        </p>
      ))}
    </div>
  )
}

/** Desenho de QR: só ilustra, não leva a lugar nenhum. */
function Codigo() {
  const L = 21
  const canto = (x: number, y: number) =>
    [
      [0, 0],
      [14, 0],
      [0, 14],
    ].some(([cx, cy]) => x >= cx - 1 && x <= cx + 7 && y >= cy - 1 && y <= cy + 7)
  let d = ''
  for (let y = 0; y < L; y++)
    for (let x = 0; x < L; x++)
      if (!canto(x, y) && (x * 7 + y * 13 + x * y * 3) % 5 < 2) d += `M${x} ${y}h1v1h-1z`
  return (
    <svg className="apt-qr" viewBox="0 0 21 21" shapeRendering="crispEdges" aria-hidden="true">
      <path d={d} />
      {[
        [0, 0],
        [14, 0],
        [0, 14],
      ].map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          fillRule="evenodd"
          d={`M${x} ${y}h7v7h-7zm1 1v5h5v-5zm1 1h3v3h-3z`}
        />
      ))}
    </svg>
  )
}

const TELAS: Record<Tela, ReactNode> = {
  inicio: (
    <>
      <Capa />
      <h4>Administração do condomínio</h4>
      <div className="apt-semog">
        {/* biome-ignore lint/performance/noImgElement: SVG estático, sem ganho com next/image */}
        <img src="/semog-logo-light.svg" alt="" width={140} height={22} />
        <p>
          <span>
            Administrado por <b>Semog</b>
          </span>
          <Icone nome="seta" />
        </p>
      </div>
      <h4>Dia a dia</h4>
      <div className="apt-taxa">
        <span>Taxa do condomínio</span>
        <p>
          R$ <b>850,00</b> <mark>A vencer</mark>
        </p>
        <strong>Pagar agora</strong>
      </div>
    </>
  ),
  encomenda: (
    <>
      <Barra titulo="Sua encomenda chegou" />
      <div className="apt-caixa">
        <svg viewBox="0 0 160 100" aria-hidden="true">
          <path d="m80 34 44-14v44L80 84z" fill="#2a3f96" />
          <path d="M80 34 36 20v44l44 20z" fill="#3b54be" />
          <path d="m80 34 44-14-44-12-44 12z" fill="#add5eb" />
          <path d="m58 14 44 13v13l-8-2.5V29L50 16.5z" fill="#fff" />
        </svg>
      </div>
      <dl>
        <dt>Recebida na portaria</dt>
        <dd>Hoje, às 14h20</dd>
      </dl>
      <div className="apt-retirada">
        <b>Código para retirada</b>
        <span>Apresente na portaria</span>
        <Codigo />
      </div>
    </>
  ),
  gestao: (
    <>
      <Capa />
      <h4>Gestão do condomínio</h4>
      <Atalhos
        itens={[
          ['casa', 'Painel de acessos'],
          ['caixa', 'Painel de encomendas'],
          ['agenda', 'Gestão de reservas'],
        ]}
      />
      <ul>
        {(
          [
            ['lista', 'Inventário patrimonial'],
            ['celular', 'Acessos ao app'],
            ['aviso', 'Avisos rápidos'],
          ] as const
        ).map(([icone, nome]) => (
          <li key={nome}>
            <Icone nome={icone} />
            {nome}
          </li>
        ))}
      </ul>
      <h4>Portaria</h4>
      <Atalhos
        itens={[
          ['casa', 'Moradores'],
          ['pessoas', 'Visitantes'],
          ['ferramenta', 'Prestadores'],
        ]}
      />
    </>
  ),
  perfil: (
    <>
      <Barra titulo="Perfil e segurança" />
      <ul className="apt-linhas">
        {(
          [
            ['rosto', 'Reconhecimento facial', true],
            ['celular', 'Celular', true],
            ['documento', 'CPF', true],
            ['carta', 'E-mail', false],
          ] as const
        ).map(([icone, nome, ok]) => (
          <li key={nome}>
            <Icone nome={icone} />
            {nome}
            <mark data-ok={ok || undefined}>{ok ? 'Validado' : 'Validar'}</mark>
          </li>
        ))}
      </ul>
      <div className="apt-taxa">
        <span>Atualizar cadastro</span>
        <p>Seus dados em dia com a administradora.</p>
        <strong>Revisar dados</strong>
      </div>
    </>
  ),
}

export function AppTelas({
  features,
  topo,
  fim,
}: {
  features: Feature[]
  topo: ReactNode
  fim: ReactNode
}) {
  const comTela = features.filter((f): f is Feature & { tela: Tela } => !!f.tela)
  const { ref, aberto, abre } = useVitrine(comTela.length, 3800)
  return (
    <div ref={ref} className="apt">
      <div className="apt-palco" aria-hidden="true">
        <div className="apt-celular">
          {comTela.map((f, i) => (
            <div
              key={f.tela}
              className="apt-tela"
              data-fase={i === aberto ? 'atual' : i < aberto ? 'foi' : 'vem'}
            >
              {TELAS[f.tela]}
            </div>
          ))}
        </div>
      </div>
      <div className="apt-topo">{topo}</div>
      <div className="apt-base">
        <div className="apt-lista">
          {comTela.map((f, i) => (
            <button
              key={f.tela}
              type="button"
              aria-pressed={i === aberto}
              style={{ '--i': i } as CSSProperties}
              onClick={() => abre(i)}
            >
              <b>{f.title}</b>
              <span>{f.description}</span>
            </button>
          ))}
        </div>
        <p className="apt-nota">Telas ilustrativas, com dados fictícios.</p>
        {fim}
      </div>
    </div>
  )
}
