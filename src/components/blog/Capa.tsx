import type { ReactNode } from 'react'
import { img } from '@/../content/media'
import { Certo } from '@/blocks/Solucoes/Certo'
import { ImageMedia } from '@/components/Media/ImageMedia'
import type { Media } from '@/types/media'

type Tom = 'navy' | 'azul' | 'gelo' | 'branco'

const DIAS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D']
const MESES = 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ')

/**
 * Capa de cada artigo, desenhada com um fato do próprio texto. Todo número
 * aqui está no `.mdx` correspondente: mudou lá, muda aqui. Artigo sem desenho
 * usa a `heroImage`.
 */
const CAPAS: Record<string, { tom: Tom; desenho: ReactNode }> = {
  'fim-escala-6x1-condominios': {
    tom: 'navy',
    desenho: (
      <>
        <p className="capa-numero">
          40h<small>por semana em dezembro de 2027</small>
        </p>
        <div className="capa-dias">
          {DIAS.map((dia, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: os sete dias são fixos e as letras se repetem
            <i key={i} data-aceso={i > 4 || undefined}>
              {dia}
            </i>
          ))}
        </div>
      </>
    ),
  },
  'administradora-ou-autogestao': {
    tom: 'gelo',
    desenho: (
      <div className="capa-chave">
        <span>Autogestão</span>
        <span>Administradora</span>
      </div>
    ),
  },
  'quanto-custa-administradora-de-condominios': {
    tom: 'branco',
    desenho: (
      <>
        <p className="capa-numero">R$ ?</p>
        <div className="capa-modelos">
          <span>Taxa fixa</span>
          <span>Por unidade</span>
          <span>Percentual</span>
        </div>
      </>
    ),
  },
  'previsao-orcamentaria-guia-sindico': {
    tom: 'azul',
    desenho: (
      <>
        <p className="capa-numero">
          12<small>meses de despesa real</small>
        </p>
        <div className="capa-meses">
          {MESES.map((mes) => (
            <i key={mes}>{mes}</i>
          ))}
        </div>
      </>
    ),
  },
  'inadimplencia-condominio-o-que-a-lei-permite': {
    tom: 'gelo',
    desenho: (
      <div className="capa-dupla">
        <p className="capa-numero">
          2%<small>de multa, no máximo</small>
        </p>
        <p className="capa-numero">
          1%<small>de juros ao mês</small>
        </p>
      </div>
    ),
  },
  'cinco-sinais-trocar-administradora': {
    tom: 'navy',
    desenho: (
      <>
        <div className="capa-sinais">
          <i data-aceso />
          <i data-aceso />
          <i />
          <i />
          <i />
        </div>
        <p className="capa-frase">Dois sinais já são um padrão.</p>
      </>
    ),
  },
  'areas-lazer-regras-de-uso': {
    tom: 'branco',
    desenho: (
      <div className="capa-placa">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.5 14.6A8.8 8.8 0 0 1 9.4 3.5a8.8 8.8 0 1 0 11.1 11.1Z" />
        </svg>
        <p className="capa-frase">Horário de silêncio</p>
      </div>
    ),
  },
  'assembleia-virtual-validade-juridica': {
    tom: 'azul',
    desenho: (
      <>
        <div className="capa-voto">
          <span data-aceso>
            <Certo />
            Sim
          </span>
          <span>Não</span>
        </div>
        <p className="capa-frase">Lei 14.309/2022</p>
      </>
    ),
  },
  'fundo-reserva-quanto-guardar-por-mes': {
    tom: 'gelo',
    desenho: (
      <>
        <p className="capa-numero">
          5% a 10%<small>da arrecadação do mês</small>
        </p>
        <div className="capa-fatia">
          <i />
        </div>
      </>
    ),
  },
  'assembleia-instalacao-checklist-condominios-novos': {
    tom: 'navy',
    desenho: (
      <ul className="capa-lista">
        {['Convenção e regimento', 'Síndico eleito', 'Orçamento aprovado', 'CNPJ e conta'].map(
          (item) => (
            <li key={item}>
              <Certo />
              {item}
            </li>
          ),
        )}
      </ul>
    ),
  },
}

/** Fotos reais das cidades, no lugar da imagem de banco do frontmatter. */
const FOTOS: Record<string, string> = {
  'administradora-de-condominios-recife-como-escolher': 'recife-hora-azul.webp',
  'administradora-de-condominios-joao-pessoa-o-que-avaliar': 'joao-pessoa-hora-azul.webp',
}

export const temFotoDeCidade = (slug: string) => slug in FOTOS

export function Capa({
  slug,
  imagem,
  sizes,
  prioridade,
}: {
  slug: string
  imagem?: Media
  sizes: string
  prioridade?: boolean
}) {
  const capa = CAPAS[slug]
  if (capa) {
    return (
      <div className="capa" data-tom={capa.tom} aria-hidden="true">
        <div className="capa-dentro">{capa.desenho}</div>
      </div>
    )
  }
  const cidade = FOTOS[slug]
  const foto = cidade ? img(cidade) : imagem
  return (
    <div className="capa" data-tom={cidade ? 'foto' : 'imagem'}>
      {foto && (
        <ImageMedia
          resource={foto}
          fill
          sizes={sizes}
          priority={prioridade}
          fetchPriority={prioridade ? 'high' : undefined}
        />
      )}
    </div>
  )
}
