/**
 * Tipos de bloco escritos à mão — substituem os `*Block` gerados pelo Payload
 * (`src/payload-types.ts`). Cada `interface XBlock` foi copiada do shape que o
 * Payload gerava a partir do `config.ts` do bloco (mesma fonte, sem
 * reinventar campos), cruzada com o que o `Component.tsx` do bloco
 * desestrutura hoje — isso garante paridade exata com o que os componentes
 * esperam, sem depender do Payload continuar instalado.
 *
 * Convenções (iguais em todo bloco):
 * - `blockType` é literal (o `RenderBlocks` despacha por ele).
 * - `id?: string | number | null` — o `RenderBlocks` usa `block.id` como
 *   `key`; aceita number pra não amarrar a origem do dado (Payload usava
 *   string, um id gerado à mão pode ser number).
 * - `blockName?: string | null` — rótulo interno do Payload, mantido opcional
 *   por compat (nenhum componente lê, mas os dados existentes têm o campo).
 * - Campo de imagem usa `number | Media` (obrigatório) ou
 *   `(number | null) | Media` (opcional) — o `number` era o id do Payload,
 *   mantido pra compat com o shape atual dos dados durante a migração.
 * - Todo campo é opcional, exceto os marcados `required: true` no `config.ts`
 *   original (esses viram campo obrigatório aqui também).
 */
import type { Media } from './media'

// ---------------------------------------------------------------------------
// Hero
// ---------------------------------------------------------------------------

export interface HeroBlock {
  blockType: 'hero'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  headline: string
  subhead?: string | null
  /** Coluna de vidro à direita do hero (`.hero-tagbox`). Sem valor, layout de 1 coluna. */
  tag?: string | null
  /** Faixa de prova colada no rodapé do hero. Vazio = não renderiza; quando preenchida, substitui `tag`. */
  proofItems?:
    | {
        /** Ex.: "4,8", "+650" */
        value: string
        label: string
        /** Mostra 5 estrelas antes do valor (só faz sentido em nota). */
        stars?: boolean | null
        /** Quando preenchido, o item vira link (a célula inteira é clicável). */
        href?: string | null
        id?: string | null
      }[]
    | null
  video?: (number | null) | Media
  poster?: (number | null) | Media
  /** `gradient`/`videoSequence` trocam o fundo por um background animado próprio; os demais preservam o comportamento de vídeo/imagem/navy sólido. */
  background?: ('video' | 'gradient' | 'videoSequence' | 'image' | 'plain') | null
  /** Ativa o tratamento `.page-hero` (altura reduzida, poster com overlay escuro). Só tem efeito sem `video`. */
  pageHeroOverlay?: boolean | null
  /** Só com `pageHeroOverlay`. `min-height` do `.page-hero`. */
  pageHeroMinHeight?: string | null
  /** Só com `pageHeroOverlay`. Opacidade de `.page-hero .bg`. */
  pageHeroPosterOpacity?: number | null
  /** Só com `pageHeroOverlay`. `background-position` de `.page-hero .bg`. */
  pageHeroBgPosition?: string | null
  /** Só com `pageHeroOverlay`. Sem `poster`, é o `background` completo do `.page-hero`; com `poster`, é o gradiente escuro de `.page-hero::after`. */
  pageHeroGradient?: string | null
  /** Só com `pageHeroOverlay`. `padding-block` (segundo valor) do `.page-hero`. */
  pageHeroPaddingBottom?: string | null
  /** `max-width` do `h1`, em `ch`. Funciona em qualquer hero, não só com `pageHeroOverlay`. */
  pageHeroHeadlineMaxWidth?: string | null
  ctas?:
    | {
        label: string
        href: string
        variant?: ('primary' | 'ghost' | 'white' | 'glass') | null
        id?: string | null
      }[]
    | null
  /** Chip de vidro "1%" do hero de vídeo (`.g-price`). Só tem efeito com `video` preenchido. */
  priceChip?: {
    value?: string | null
    label?: string | null
  }
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

export interface StatsBlock {
  blockType: 'stats'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title?: string | null
  /** `grid` = grade de mini-stats. `feature` = ledger editorial (número + rótulo + `detail`). `band` = faixa horizontal de 5 colunas (usada na home). Vazio = 'grid'. */
  variant?: ('grid' | 'feature' | 'band' | 'mapa') | null
  /** Fim de `title` em degradê. Só com `variant: 'mapa'`. */
  titleAccent?: string | null
  items?:
    | {
        value: number
        prefix?: string | null
        suffix?: string | null
        label: string
        /** Frase curta de apoio, só no variant "feature"/"band". */
        detail?: string | null
        id?: string | null
      }[]
    | null
}

// ---------------------------------------------------------------------------
// ValuesMarquee
// ---------------------------------------------------------------------------

export interface ValuesMarqueeBlock {
  blockType: 'valuesMarquee'
  id?: string | number | null
  blockName?: string | null
  variant?: ('values' | 'ticker') | null
  /** Valores exibidos na faixa (ex.: TRANSPARÊNCIA, RETIDÃO, DINÂMICA). */
  items: string[]
  /** Divisor entre os valores. Default "/". */
  separator?: string | null
}

// ---------------------------------------------------------------------------
// WordsSection
// ---------------------------------------------------------------------------

export interface WordsSectionBlock {
  blockType: 'wordsSection'
  id?: string | number | null
  blockName?: string | null
  variant?: ('manifesto' | 'problem' | 'argument') | null
  eyebrow?: string | null
  /** Aceita `<em>...</em>` embutido pro destaque em ice. */
  text: string
  /** Parágrafo de apoio abaixo de `text`. Só usado pelo variant `argument`. */
  sub?: string | null
}

// ---------------------------------------------------------------------------
// Pillars
// ---------------------------------------------------------------------------

export interface PillarsBlock {
  blockType: 'pillars'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  /** Zera o padding-top da seção (usado na Home/`semog`). */
  tightTop?: boolean | null
  light?: boolean | null
  white?: boolean | null
  /** Tipografia levemente menor (`h3`/`p`). */
  compact?: boolean | null
  /** Colunas encolhem a seção sem perder conteúdo. */
  variant?: ('rows' | 'columns') | null
  items: {
    glyph?: string | null
    title: string
    text: string
    /** Só no desenho em linhas. */
    link?: { label: string; href: string }
    id?: string | null
  }[]
  /** `gelo`: fundo azul gelo com as palavras gigantes. */
  tom?: 'gelo' | null
}

// ---------------------------------------------------------------------------
// Timeline
// ---------------------------------------------------------------------------

export interface TimelineBlock {
  blockType: 'timeline'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title?: string | null
  /** Fim de `title` em degradê. Só com `variant: 'palco'`. */
  titleAccent?: string | null
  /** `palco`: um marco por vez em tela cheia, com o ano girando (`Historia`). */
  variant?: 'palco' | null
  text?: string | null
  items: {
    date: string
    title: string
    text: string
    image?: (number | null) | Media
    /** `object-position` da foto no palco. */
    foco?: string | null
    /** Ilustração animada no lugar da foto. */
    cena?: 'chat' | 'contas' | 'one' | null
    /** Marca o cartão atual (glow). */
    now?: boolean | null
    id?: string | null
  }[]
}

// ---------------------------------------------------------------------------
// SolucoesBento
// ---------------------------------------------------------------------------

export interface SolucoesBentoBlock {
  blockType: 'solucoesBento'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title: string
  cards: {
    image: number | Media
    tag?: string | null
    title: string
    text: string
    href?: string | null
    /** Ocupa o card alto (coluna larga) do bento. */
    tall?: boolean | null
    id?: string | null
  }[]
}

// ---------------------------------------------------------------------------
// SolutionSplit
// ---------------------------------------------------------------------------

export interface SolutionSplitBlock {
  blockType: 'solutionSplit'
  id?: string | number | null
  blockName?: string | null
  items: {
    variant?: ('split' | 'assoc') | null
    kicker?: string | null
    title: string
    text?: string | null
    /** Pills de serviços incluídos — só na variante split. */
    tags?:
      | {
          label: string
          id?: string | null
        }[]
      | null
    image: number | Media
    /** Inverte o lado: imagem à esquerda, texto à direita. Só na variante split. */
    reversed?: boolean | null
    /** Link-arrow — só na variante full-bleed. */
    ctaLabel?: string | null
    ctaHref?: string | null
    /**
     * Âncora da seção deste item (ex.: `residenciais` para
     * `/solucoes#residenciais`). Fica no item, não no bloco, porque cada item
     * vira uma `<section>` própria e os links da home apontam pra uma delas.
     */
    anchor?: string | null
    id?: string | null
  }[]
}

// ---------------------------------------------------------------------------
// ProdutosGrid
// ---------------------------------------------------------------------------

export interface ProdutosGridBlock {
  blockType: 'produtosGrid'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title: string
  cards: {
    image: number | Media
    theme: 'on-white' | 'on-navy' | 'on-deep'
    tag?: string | null
    title: string
    text: string
    href?: string | null
    id?: string | null
  }[]
}

// ---------------------------------------------------------------------------
// FeatureGrid
// ---------------------------------------------------------------------------

export interface FeatureGridBlock {
  blockType: 'featureGrid'
  id?: string | number | null
  blockName?: string | null
  variant?: ('dark' | 'light' | 'rows') | null
  /** Só com `variant:"dark"`. Envolve o grid em `Section light`. */
  light?: boolean | null
  /** Só com `light` ativo — troca `.sec-light` por `.sec-light white`. */
  white?: boolean | null
  /** `2` reproduz `.why-grid` (2 colunas); `3` é o grid genérico padrão. */
  columns?: ('2' | '3') | null
  /** Só com `variant:"dark"`. Troca a entrada por card por entrada em grupo. */
  stagger?: boolean | null
  eyebrow?: string | null
  title?: string | null
  /** Trecho final de `title` a destacar em gradiente. */
  titleAccent?: string | null
  /** Só com `variant:"rows"`. Parágrafo de apresentação abaixo do `title`. */
  intro?: string | null
  /** Só com `variant:"rows"`. Link ao fim da lista (`.svc-more`). */
  moreLink?: {
    label?: string | null
    href?: string | null
  }
  features?:
    | {
        /** Glifo/emoji livre — só é renderizado no variant escuro, e só quando `iconSvg` não está preenchido. */
        icon?: string | null
        /** Markup interno do ícone (paths/circles/rects, sem a tag `<svg>` em volta). Tem prioridade sobre `icon`. */
        iconSvg?: string | null
        title: string
        /** Não usado no `variant:"rows"`. */
        description?: string | null
        /** Só com `variant:"rows"`. Selo inline ao lado do título da linha. */
        badge?: string | null
        id?: string | null
      }[]
    | null
}

// ---------------------------------------------------------------------------
// Cities
// ---------------------------------------------------------------------------

export interface CitiesBlock {
  blockType: 'cities'
  /** Fim de `title` em degradê. */
  titleAccent?: string | null
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title?: string | null
  items?:
    | {
        city: string
        uf: string
        role?: string | null
        /** Página da unidade; com ela o painel inteiro vira link. */
        href?: string | null
        image?: (number | null) | Media
        id?: string | null
      }[]
    | null
}

// ---------------------------------------------------------------------------
// HumanQuote
// ---------------------------------------------------------------------------

export interface HumanQuoteBlock {
  blockType: 'humanQuote'
  id?: string | number | null
  blockName?: string | null
  quote: string
  author?: string | null
  image: number | Media
  caption?: string | null
}

// ---------------------------------------------------------------------------
// Prestacao
// ---------------------------------------------------------------------------

export interface PrestacaoBlock {
  /** Âncora da seção (ex.: `prestacao` para `/solucoes#prestacao`). */
  anchor?: string | null
  blockType: 'prestacao'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title: string
  text?: string | null
  image: number | Media
  list: {
    icon?: string | null
    title: string
    text: string
    id?: string | null
  }[]
}

// ---------------------------------------------------------------------------
// TecnologiaRoadmap
// ---------------------------------------------------------------------------

export interface TecnologiaRoadmapBlock {
  /** Âncora da seção (ex.: `prestacao` para `/solucoes#prestacao`). */
  anchor?: string | null
  blockType: 'tecnologiaRoadmap'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title: string
  text?: string | null
  intro: {
    /** Ex.: dashboard do Semog One. */
    image?: (number | null) | Media
    /** Selo acima do nome (ex.: "Plataforma própria"). */
    badge?: string | null
    name: string
    description: string
    tags?:
      | {
          label: string
          id?: string | null
        }[]
      | null
  }
  roadmapLabel?: string | null
  steps: {
    title: string
    text: string
    status: string
    /** Destaca o status como "no ar" (`.status.live`). */
    live?: boolean | null
    id?: string | null
  }[]
}

// ---------------------------------------------------------------------------
// ClubeBeneficios
// ---------------------------------------------------------------------------

export interface ClubeBeneficiosBlock {
  /** Âncora da seção (ex.: `prestacao` para `/solucoes#prestacao`). */
  anchor?: string | null
  blockType: 'clubeBeneficios'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title: string
  text?: string | null
  items: {
    icon?: string | null
    title: string
    text: string
    id?: string | null
  }[]
  note?: string | null
}

// ---------------------------------------------------------------------------
// Socios
// ---------------------------------------------------------------------------

export interface SociosBlock {
  blockType: 'socios'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title: string
  text?: string | null
  items: {
    title: string
    text: string
    id?: string | null
  }[]
  image: number | Media
  caption?: string | null
  /** `aberta`: a foto ocupa a largura da tela e se dissolve no fundo azul. */
  tom?: 'aberta' | null
}

// ---------------------------------------------------------------------------
// Registros
// ---------------------------------------------------------------------------

export interface RegistrosBlock {
  blockType: 'registros'
  id?: string | number | null
  blockName?: string | null
  title?: string | null
  light?: boolean | null
  /** Só com `light` ativo — troca `.sec-light` por `.sec-light white`. */
  white?: boolean | null
  items?:
    | {
        label: string
        id?: string | null
      }[]
    | null
}

// ---------------------------------------------------------------------------
// AppShowcase
// ---------------------------------------------------------------------------

export interface AppShowcaseBlock {
  /** Âncora da seção (ex.: `prestacao` para `/solucoes#prestacao`). */
  anchor?: string | null
  blockType: 'appShowcase'
  /** Fim de `title` em degradê. */
  titleAccent?: string | null
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title: string
  text?: string | null
  image?: (number | null) | Media
  theme?: ('light' | 'deep') | null
  /** Segunda tela, exibida atrás da primeira com rotação leve. Vazio = uma imagem só. */
  imageSecondary?: (number | null) | Media
  /** Nota pública do app. Só preencher enquanto bater com as lojas. */
  rating?: {
    /** Ex.: "4,8" */
    score?: string | null
    label?: string | null
  }
  stores?: {
    /** URL da ficha na App Store */
    appStore?: string | null
    /** URL da ficha no Google Play */
    playStore?: string | null
  }
  features?:
    | {
        title: string
        description: string
        /** Tela do app que este item abre no celular (`AppShowcase/Telas.tsx`). */
        tela?: 'inicio' | 'encomenda' | 'gestao' | 'perfil'
        id?: string | null
      }[]
    | null
  cta?: {
    label?: string | null
    href?: string | null
  }
}

// ---------------------------------------------------------------------------
// Testimonials
// ---------------------------------------------------------------------------

export interface TestimonialsBlock {
  blockType: 'testimonials'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title?: string | null
  items?:
    | {
        quote: string
        author: string
        role?: string | null
        /** Condomínio ou empresa */
        org?: string | null
        city?: string | null
        /** Estrelas. Vazio = sem estrelas. */
        rating?: number | null
        photo?: (number | null) | Media
        id?: string | null
      }[]
    | null
  /** Faixa de nomes/logos abaixo dos depoimentos. Sem imagem, renderiza o nome em texto. */
  logos?:
    | {
        name: string
        logo?: (number | null) | Media
        id?: string | null
      }[]
    | null
}

// ---------------------------------------------------------------------------
// Faq
// ---------------------------------------------------------------------------

export interface FaqBlock {
  blockType: 'faq'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title?: string | null
  white?: boolean | null
  /** Zera o padding-top da seção — só na família `administracao-de-condominios*`. */
  tightTop?: boolean | null
  /** Fundo `--bg-deep` escuro em vez de `.sec-light`. Sem efeito se `white` também estiver marcado. */
  dark?: boolean | null
  items?:
    | {
        question: string
        answer: string
        id?: string | null
      }[]
    | null
}

// ---------------------------------------------------------------------------
// CTABand
// ---------------------------------------------------------------------------

export interface CTABandBlock {
  blockType: 'ctaBand'
  id?: string | number | null
  blockName?: string | null
  variant?: ('band' | 'centered') | null
  title: string
  /** Trecho final de `title` a destacar em gradiente. Só no variant `centered`. */
  titleAccent?: string | null
  text?: string | null
  cta: {
    label: string
    href: string
  }
  /** Segundo caminho, ao lado do CTA principal (ex.: WhatsApp). Só tem efeito na variante `centered`. */
  secondaryCta?: {
    label?: string | null
    href?: string | null
  }
  /** Só no variant `centered`. Default `white`. */
  buttonVariant?: ('white' | 'primary') | null
  /** Só no variant `centered`. `max-width` do `.final-cta h2`. */
  headingMaxWidth?: string | null
  /** Só no variant `centered`. `font-size` do `.final-cta h2`. Vazio = tamanho padrão de `h2`. */
  headingFontSize?: string | null
}

// ---------------------------------------------------------------------------
// CustoChecklist
// ---------------------------------------------------------------------------

export interface CustoChecklistBlock {
  blockType: 'custoChecklist'
  id?: string | number | null
  blockName?: string | null
  title: string
  /** Trecho final de `title` a destacar em gradiente `.gx`. */
  titleAccent?: string | null
  paragraphs: {
    text: string
    id?: string | null
  }[]
  cta: {
    label: string
    href: string
  }
  /** Rótulo acima da lista (`.cost-card .top`). */
  checklistLabel: string
  checklist: {
    text: string
    id?: string | null
  }[]
}

// ---------------------------------------------------------------------------
// RichText
// ---------------------------------------------------------------------------

/**
 * Nó lexical genérico — não modelamos o schema completo do editor rich text
 * (fora do escopo desta task, só blocos); só o suficiente pra tipar o
 * conteúdo serializado que `@payloadcms/richtext-lexical/react` consome hoje.
 * `type`/`version` são obrigatórios (não `?`) porque `SerializedLexicalNode`
 * (pacote `lexical`) os exige assim em todo nó, incluindo `root` — confirmado
 * pelo `tsc` da Task 3 ao tipar `RichText/Component.tsx` contra este tipo.
 */
export interface RichTextBlock {
  blockType: 'richText'
  id?: string | number | null
  blockName?: string | null
  /**
   * Corpo em MDX (markdown) — substitui o lexical JSON do Payload (Task 3).
   * Renderizado via `next-mdx-remote/rsc` (`RichText/Component.tsx`).
   */
  body?: string | null
  /** Tratamento `.legal-body` (medida 760px), usado em `/privacidade` e `/termos`. */
  legal?: boolean | null
}

/**
 * Controle de cookies da Política de Privacidade — o lugar onde o visitante
 * desliga análise/marketing e muda de ideia depois (ver
 * `blocks/CookiePreferences/Component.tsx`). Herda a medida de `.legal-body`,
 * então só faz sentido numa página legal.
 */
export interface CookiePreferencesBlock {
  blockType: 'cookiePreferences'
  id?: string | number | null
  blockName?: string | null
  /** Título da seção; omitido, usa "Suas preferências de cookies". */
  title?: string | null
  /** Parágrafo de apoio acima dos interruptores. */
  description?: string | null
}

// ---------------------------------------------------------------------------
// BlogList / BlogFeatured — posts lidos de `src/lib/blog.ts` (MDX), por slug
// ---------------------------------------------------------------------------

export interface BlogListBlock {
  blockType: 'blogList'
  id?: string | number | null
  blockName?: string | null
  title?: string | null
  /** Quantidade de posts a exibir; omitido, a grade traz todos. */
  limit?: number | null
  /** Slug do post a excluir da grade — o mesmo de um `BlogFeatured` logo acima, pra não duplicá-lo. */
  excludePost?: string | null
  /** Zera o padding-top da seção — usar quando este bloco vem logo após um BlogFeatured. */
  tightTop?: boolean | null
}

export interface BlogFeaturedBlock {
  blockType: 'blogFeatured'
  id?: string | number | null
  blockName?: string | null
  /** Slug do post exibido em destaque (card grande, 2 colunas) — resolvido via `getPostBySlug`. */
  post: string
}

// ---------------------------------------------------------------------------
// Showcase
// ---------------------------------------------------------------------------

export interface ShowcaseBlock {
  blockType: 'showcase'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title: string
  text?: string | null
  features?:
    | {
        title: string
        description: string
        id?: string | null
      }[]
    | null
  cta?: {
    label?: string | null
    href?: string | null
  }
  mediaSide?: ('left' | 'right') | null
}

// ---------------------------------------------------------------------------
// Benefits
// ---------------------------------------------------------------------------

export interface BenefitsBlock {
  blockType: 'benefits'
  id?: string | number | null
  blockName?: string | null
  variant?: ('grid' | 'bento') | null
  eyebrow?: string | null
  title?: string | null
  /** Trecho final de `title` a destacar em gradiente. Só no variant bento. */
  titleAccent?: string | null
  items?:
    | {
        title: string
        description: string
        /** Número gigante da célula (.num). Só no variant bento. */
        value?: string | null
        /** Foto de fundo da célula (c4). Só no variant bento. */
        image?: (number | null) | Media
        id?: string | null
      }[]
    | null
}

// ---------------------------------------------------------------------------
// ContactInfo
// ---------------------------------------------------------------------------

export interface ContactInfoBlock {
  blockType: 'contactInfo'
  id?: string | number | null
  blockName?: string | null
  variant?: ('grid' | 'card' | 'units') | null
  eyebrow?: string | null
  title?: string | null
  /** Só na variante `card`. Trecho final de `title` a destacar em `.gx`. */
  titleAccent?: string | null
  items?:
    | {
        city: string
        uf: string
        address: string
        phone: string
        photo?: (number | null) | Media
        /** Nas variantes `card`/`units`. Selo sobre a foto (`card`) ou texto puro acima do título (`units`). */
        chip?: string | null
        /** Só na variante `card`. Segunda linha do endereço. */
        addressDetail?: string | null
        /** Nas variantes `card`/`units`. Telefone formatado (distinto de `whatsapp`, que é usado no link `wa.me`). */
        whatsappDisplay?: string | null
        /** Nas variantes `card`/`units`. Linha "Horário". */
        hours?: string | null
        /** Nas variantes `card`/`units`. Link do CTA ("Como chegar"/"Ver no mapa"). */
        mapsHref?: string | null
        id?: string | null
      }[]
    | null
  whatsapp?: string | null
  /** Só na variante `units`. Horário comum a todas, uma vez só. */
  text?: string | null
  /** Só na variante `units`. Autores dos vídeos; vazio mostra só o aviso de imagem ilustrativa. */
  creditos?: { texto: string; href: string }[]
}

// ---------------------------------------------------------------------------
// FormEmbed
// ---------------------------------------------------------------------------

export interface FormEmbedBlock {
  blockType: 'formEmbed'
  id?: string | number | null
  blockName?: string | null
  formType: 'contato'
  title?: string | null
  titleAccent?: string | null
  text?: string | null
}

// ---------------------------------------------------------------------------
// PropostaAbertura
// ---------------------------------------------------------------------------

export interface PropostaAberturaBlock {
  blockType: 'propostaAbertura'
  id?: string | number | null
  blockName?: string | null
  imagem: Media
  title: string
  titleAccent: string
  text: string
  whatsapp: { label: string; href: string }
  phone: { label: string; href: string }
  formTitle: string
  formText: string
  passosTitle: string
  passosAccent: string
}

// ---------------------------------------------------------------------------
// PropostaBand
// ---------------------------------------------------------------------------

/**
 * Faixa full-bleed de captação (argumento à esquerda, formulário em card de
 * vidro à direita) — a composição das landings de cidade trazida pra home.
 */
export interface PropostaBandBlock {
  blockType: 'propostaBand'
  /** Só na variante `final`: já marca o tipo no formulário. */
  tipo?: 'Incorporadora'
  /** Só na variante `final`: o que ter em mãos para a primeira conversa. */
  levar?: { title: string; items: string[] }
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title: string
  text?: string | null
  /** Número gigante em gradiente ice (mesmo recurso do "1%" do Garante). */
  highlight?: {
    value?: string | null
    label?: string | null
  }
  /** Provas curtas com filete no topo, ecoando as colunas de pilares. */
  proofs?:
    | {
        label: string
        id?: string | null
      }[]
    | null
  whatsapp?: {
    label?: string | null
    href?: string | null
  }
  /**
   * Telefone clicável ao lado do WhatsApp. `href` em `tel:` + E.164 — é o mesmo
   * número que a `Organization` declara em `telephone`/`contactPoint`
   * (`src/lib/seo.ts`), e é o que faz o dado estruturado ter lastro no que a
   * página mostra.
   */
  phone?: {
    label?: string | null
    href?: string | null
  }
  /** `gradiente` usa a textura de banda do site; `foto` usa `image` com overlay. */
  background?: ('gradiente' | 'foto') | null
  image?: (number | null) | Media
  /** Fim de `title` em degradê. Só com `variant: 'final'`. */
  titleAccent?: string | null
  /** Autores das fotos da página, em letra pequena sob o painel. Só no `final`. */
  creditos?: { texto: string; href: string }[] | null
  /** `final`: desfecho da página, num painel único e sem `highlight`/`proofs`/foto. Usado pela home. */
  variant?: 'final' | null
}

// ---------------------------------------------------------------------------
// Compare
// ---------------------------------------------------------------------------

export interface CompareBlock {
  blockType: 'compare'
  id?: string | number | null
  blockName?: string | null
  title: string
  before: {
    tag: string
    items: {
      text: string
      id?: string | null
    }[]
  }
  after: {
    tag: string
    items: {
      text: string
      id?: string | null
    }[]
  }
}

// ---------------------------------------------------------------------------
// DevQuote
// ---------------------------------------------------------------------------

export interface DevQuoteBlock {
  blockType: 'devQuote'
  id?: string | number | null
  blockName?: string | null
  /** Aceita `<em>...</em>` embutido pro trecho final em destaque (cor ice). */
  quote: string
  cite?: string | null
}

// ---------------------------------------------------------------------------
// ProcessoTimeline
// ---------------------------------------------------------------------------

export interface ProcessoTimelineBlock {
  blockType: 'processoTimeline'
  id?: string | number | null
  blockName?: string | null
  eyebrow?: string | null
  title: string
  items: {
    /** Markup interno do ícone do dot (paths/circles/rects, sem a tag `<svg>` em volta), viewBox 24x24. */
    iconSvg: string
    title: string
    text: string
    tags?:
      | {
          label: string
          id?: string | null
        }[]
      | null
    id?: string | null
  }[]
}

// ---------------------------------------------------------------------------
// Bairros
// ---------------------------------------------------------------------------

export interface BairrosBlock {
  blockType: 'bairros'
  id?: string | number | null
  blockName?: string | null
  title: string
  items?:
    | {
        label: string
        id?: string | null
      }[]
    | null
  /** Nota de apoio abaixo dos pills. */
  note?: string | null
}

// ---------------------------------------------------------------------------
// QuickLinks
// ---------------------------------------------------------------------------

export interface QuickLinksBlock {
  blockType: 'quickLinks'
  id?: string | number | null
  blockName?: string | null
  /** O ref sempre mostra exatamente 3 atalhos (WhatsApp/e-mail/proposta). */
  items?:
    | {
        /** Glifo de vidro do card (`.quick-card .ic`). */
        icon: 'whatsapp' | 'email' | 'document'
        title: string
        description: string
        /** Linha em destaque do cartão. */
        value: string
        href: string
        /** Abre em nova aba (`target="_blank" rel="noopener"`). */
        external?: boolean | null
        id?: string | null
      }[]
    | null
}

// ---------------------------------------------------------------------------
// SelfServe
// ---------------------------------------------------------------------------

export interface SelfServeBlock {
  blockType: 'selfServe'
  id?: string | number | null
  blockName?: string | null
  title: string
  /** Trecho final de `title` a destacar em `.gx`. */
  titleAccent?: string | null
  text?: string | null
  items?:
    | {
        title: string
        /** Por onde resolve: "Pelo WhatsApp", "Na área do cliente". */
        description: string
        /** Destino, ou `mensagem` para abrir o WhatsApp com o pedido escrito (sem números). */
        href?: string
        mensagem?: string
        id?: string | null
      }[]
    | null
}

// ---------------------------------------------------------------------------
// LegalHero
// ---------------------------------------------------------------------------

export interface LegalHeroBlock {
  blockType: 'legalHero'
  id?: string | number | null
  blockName?: string | null
  headline: string
  /** Linha `.upd` abaixo do título, ex.: "Última atualização: julho de 2026". */
  updatedText?: string | null
}

// ---------------------------------------------------------------------------
// Reconhecimento
// ---------------------------------------------------------------------------

export interface ReconhecimentoBlock {
  blockType: 'reconhecimento'
  id?: string | number | null
  blockName?: string | null
  /** Rótulo do programa/prêmio, ex.: "G20 Condo · Superlógica". */
  eyebrow?: string | null
  /** A conquista em uma linha. Cuidado com o escopo — ver doc do componente. */
  title: string
  /** Trecho final de `title` em `.gx-ice`, mesmo padrão do `CTABand`. */
  titleAccent?: string | null
  /** O que o reconhecimento significa: 2 a 3 frases, sem release corporativo. */
  text: string
  /** Ciclos/edições anteriores, exibidos como histórico à direita. */
  history?:
    | {
        /** Ex.: "2024/25" */
        period: string
        /** Ex.: "3º lugar" */
        result: string
        id?: string | null
      }[]
    | null
  /** Link para o post que conta a história por trás — opcional. */
  cta?: {
    label: string
    href: string
  } | null
  /** Foto real do reconhecimento. Com ela, a faixa vira seção: `position` grande, texto e foto. */
  image?: (string | null) | Media
  /** Cor da seção seguinte: a borda de baixo se dissolve nela em janelas. Só com `image`. */
  passagem?: string | null
  /** Posição em destaque, ex.: "5º". Só aparece com `image`. */
  position?: string | null
}

// ---------------------------------------------------------------------------
// SemogOne
// ---------------------------------------------------------------------------

export interface SemogOneBlock {
  blockType: 'semogOne'
  id?: string | number | null
  blockName?: string | null
  title: string
  /** Fim de `title` em degradê. */
  titleAccent?: string | null
  text: string
  /** Cada cartão aponta para um desenho de tela do próprio componente. */
  cards: {
    tela: 'ata' | 'assinatura' | 'whatsapp' | 'despesa' | 'previsao'
    title: string
    text: string
    link?: { label: string; href: string }
  }[]
  /** Aviso de que os desenhos usam dados fictícios. */
  note: string
  cta: { label: string; href: string }
}

// ---------------------------------------------------------------------------
// Soluções
// ---------------------------------------------------------------------------

interface BlocoBase {
  id?: string | number | null
  blockName?: string | null
}

// ---------------------------------------------------------------------------
// Páginas de serviço: administração, prestação de contas e software de gestão
// ---------------------------------------------------------------------------

/** Em todos, `titleAccent` é o fim exato de `title`, em degradê. */
export interface ServicoAberturaBlock extends BlocoBase {
  blockType: 'servicoAbertura'
  title: string
  titleAccent: string
  text: string
  image?: Media
  /** No lugar da foto: o mês em lista, com a nota de cada despesa. Dados fictícios. */
  despesas?: {
    title: string
    items: { nome: string; valor: string; documento: string; fornecedor: string }[]
    note: string
  }
  ctas: { label: string; href: string; variant: 'white' | 'glass' }[]
}

export interface ServicoMesBlock extends BlocoBase {
  blockType: 'servicoMes'
  title: string
  titleAccent: string
  /** `dias` acendem no calendário quando o passo chega. */
  items: { title: string; text: string; quem: 'semog' | 'sindico'; dias: number[] }[]
  note: string
}

export interface ServicoMosaicoBlock extends BlocoBase {
  blockType: 'servicoMosaico'
  title: string
  titleAccent: string
  items: { title: string; text: string; link?: { label: string; href: string } }[]
}

export interface ServicoPrecoBlock extends BlocoBase {
  blockType: 'servicoPreco'
  title: string
  titleAccent: string
  text: string
  cta: { label: string; href: string }
  listTitle: string
  items: string[]
}

export interface ServicoComparadorBlock extends BlocoBase {
  blockType: 'servicoComparador'
  title: string
  titleAccent: string
  antes: string
  depois: string
  note: string
}

export interface ServicoPassosBlock extends BlocoBase {
  blockType: 'servicoPassos'
  title: string
  titleAccent: string
  items: { title: string; text: string }[]
}

/** Página `/eventos` inteira. `titleAccent` é o fim exato de `title`. */
export interface EventosBlock extends BlocoBase {
  blockType: 'eventos'
  title: string
  titleAccent: string
  text: string
  video: { arquivo: Media; poster: Media; legenda: string; inicio?: number }
  paineis: {
    onde: string
    title: string
    text: string
    tom: 'foto' | 'gelo'
    image?: Media
    edicoes?: { ano: string; text: string }[]
    cta?: { label: string; href: string }
  }[]
  proximo: {
    title: string
    titleAccent: string
    text: string
    cta: { label: string; href: string }
    /** Aviso sobre as imagens da página. */
    nota: string
  }
}

export interface ServicoRiscadoBlock extends BlocoBase {
  blockType: 'servicoRiscado'
  title: string
  items: string[]
  end: string
  endAccent: string
  text: string
}

export interface SolucoesAberturaBlock extends BlocoBase {
  blockType: 'solucoesAbertura'
  /** Uma linha do título por item. */
  headline: string[]
  text: string
  pedidos: { assunto: string; resolvido: string }[]
  ctas: { label: string; href: string; variant: 'white' | 'glass' }[]
}

export interface SolucoesServicosBlock extends BlocoBase {
  blockType: 'solucoesServicos'
  title: string
  titleAccent?: string | null
  items: { title: string; text: string }[]
}

export interface SolucoesFilmeBlock extends BlocoBase {
  blockType: 'solucoesFilme'
  title: string
  titleAccent?: string | null
  text: string
  /** Seis passos, na ordem das cenas de `Solucoes/Filme.tsx`. */
  passos: { title: string; text: string }[]
  oficinas: {
    demo: 'previsao' | 'contas' | 'recados'
    title: string
    text: string
    /** Convite para mexer na demonstração. */
    dica?: string
    anchor?: string
    link?: { label: string; href: string }
  }[]
  /** Aviso de que as demonstrações usam dados fictícios. */
  note: string
  /** O que ainda vai ser lançado, sempre com o ano no título. */
  novidades?: {
    title: string
    items: { cena: 'contratos' | 'manutencao'; title: string; text: string }[]
    /** Diz que é ilustração e que ainda não foi lançado. */
    note: string
  }
}

export interface SolucoesPublicosBlock extends BlocoBase {
  blockType: 'solucoesPublicos'
  title: string
  titleAccent?: string | null
  image: number | Media
  items: { anchor: string; title: string; text: string; lista: string[] }[]
  /** Apresentação completa, fora do shell do site. */
  convite?: { label: string; href: string }
}

export interface ObraEtapasBlock extends BlocoBase {
  blockType: 'obraEtapas'
  title: string
  titleAccent?: string | null
  /** Cinco etapas, na ordem dos documentos de `Obra/Folhas`. `icone`: `d` dos traços, 24x24. */
  items: { icone: string[]; title: string; text: string; tags: string[] }[]
  note: string
}

export interface ObraGanhosBlock extends BlocoBase {
  blockType: 'obraGanhos'
  title: string
  titleAccent?: string | null
  image: number | Media
  principal: { title: string; text: string }
  items: { title: string; text: string }[]
  cidades: { title: string; text: string; fotos: { nome: string; image: number | Media }[] }
}

export interface ObraPapeisBlock extends BlocoBase {
  blockType: 'obraPapeis'
  title: string
  titleAccent?: string | null
  text: string
  /** O que cada lado cuida, em poucas palavras, sob o nome da coluna. */
  lados: { construtora: string; semog: string }
  fases: { nome: string; nota?: string; construtora: string[]; semog: string[] }[]
  note: string
  convite: { label: string; href: string }
}

// ---------------------------------------------------------------------------
// Union — todos os blocos (mesma ordem do `layout` de `Page` em payload-types.ts)
// ---------------------------------------------------------------------------

export type Block =
  | HeroBlock
  | StatsBlock
  | ValuesMarqueeBlock
  | WordsSectionBlock
  | PillarsBlock
  | TimelineBlock
  | SolucoesBentoBlock
  | SolutionSplitBlock
  | ProdutosGridBlock
  | FeatureGridBlock
  | CitiesBlock
  | HumanQuoteBlock
  | PrestacaoBlock
  | TecnologiaRoadmapBlock
  | ClubeBeneficiosBlock
  | SociosBlock
  | RegistrosBlock
  | AppShowcaseBlock
  | TestimonialsBlock
  | FaqBlock
  | CTABandBlock
  | CustoChecklistBlock
  | RichTextBlock
  | BlogListBlock
  | BlogFeaturedBlock
  | ShowcaseBlock
  | BenefitsBlock
  | ContactInfoBlock
  | FormEmbedBlock
  | PropostaAberturaBlock
  | PropostaBandBlock
  | CompareBlock
  | DevQuoteBlock
  | ProcessoTimelineBlock
  | BairrosBlock
  | QuickLinksBlock
  | SelfServeBlock
  | LegalHeroBlock
  | ReconhecimentoBlock
  | SemogOneBlock
  | SolucoesAberturaBlock
  | SolucoesServicosBlock
  | SolucoesFilmeBlock
  | SolucoesPublicosBlock
  | EventosBlock
  | ServicoAberturaBlock
  | ServicoMesBlock
  | ServicoMosaicoBlock
  | ServicoPrecoBlock
  | ServicoComparadorBlock
  | ServicoPassosBlock
  | ServicoRiscadoBlock
  | ObraEtapasBlock
  | ObraPapeisBlock
  | ObraGanhosBlock
  | CookiePreferencesBlock
