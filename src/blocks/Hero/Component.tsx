import Link from 'next/link'
import { ImageMedia } from '@/components/Media/ImageMedia'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Section } from '@/components/ui/Section'
import { Chars } from '@/motion/Chars'
import { Fade } from '@/motion/Fade'
import { GradientBackground } from '@/motion/GradientBackground'
import { VideoSequenceBackground } from '@/motion/VideoSequenceBackground'
import type { HeroBlock as HeroBlockType } from '@/types/blocks'
import type { Media } from '@/types/media'

function mediaUrl(resource?: number | Media | null): string | undefined {
  if (!resource || typeof resource === 'number') return undefined
  return resource.url ?? undefined
}

/**
 * Scrim sobre o `GradientBackground` (`background: 'gradient'`) — o
 * `Container` do hero é `justify-end` (conteúdo colado embaixo), então o
 * escurecimento cresce de cima (quase nada) pra baixo (mais forte), sem
 * esconder o próprio gradiente no resto da seção.
 */
const GRADIENT_OVERLAY =
  'linear-gradient(180deg, rgba(5,8,26,0) 0%, rgba(5,8,26,0.12) 45%, rgba(5,8,26,0.62) 100%)'

/**
 * Scrim sobre `VideoSequenceBackground` (`background: 'videoSequence'`). O
 * vídeo é mais claro que o gradiente, então leva um tint geral leve + reforço
 * embaixo pra manter headline/tagbox legíveis (o conteúdo é `justify-end`).
 */
const VIDEO_SEQUENCE_OVERLAY =
  'linear-gradient(180deg, rgba(5,8,26,0.42) 0%, rgba(5,8,26,0.12) 34%, rgba(5,8,26,0.5) 66%, rgba(10,16,46,1) 100%)'

/**
 * Faixa de prova no rodapé do hero. Renderiza como o último item do wrapper
 * flex-column (ver comentário acima do `Container`, mais abaixo) — não com
 * `position: absolute`, que sobreporia subhead/CTAs em vez de lhes tomar
 * espaço; sendo um item de flex normal, ela sempre fica colada embaixo sem
 * cobrir nada. Fundo escuro translúcido pros números ficarem legíveis sobre
 * qualquer frame do vídeo. Substitui a `.hero-tagbox` na home: as duas
 * ocupavam o mesmo canto, e quatro números verificáveis valem mais acima da
 * dobra que três substantivos.
 */
function ProofBar({ items }: { items: NonNullable<HeroBlockType['proofItems']> }) {
  return (
    <div className="hero-proof">
      <Container>
        <div className="hero-proof-grid">
          {items.map((item) => {
            const content = (
              <>
                <span className="hero-proof-n">
                  {item.stars && (
                    <span className="hero-proof-stars" aria-hidden="true">
                      ★★★★★
                    </span>
                  )}
                  {item.value}
                </span>
                <span className="hero-proof-l">{item.label}</span>
              </>
            )
            return (
              <div key={item.id ?? item.label} className="hero-proof-item">
                {item.href ? (
                  // O `<a>` fica DENTRO do item, não no lugar dele: a célula
                  // do grid continua sendo o `div`, então padding, borda e as
                  // regras `nth-child` do mobile (`.hero-proof-*` em
                  // `theme.css`) seguem intactas. `.hero-proof-link` repete o
                  // layout interno da célula pro link preenchê-la inteira.
                  <Link href={item.href} className="hero-proof-link">
                    {content}
                  </Link>
                ) : (
                  content
                )}
              </div>
            )
          })}
        </div>
      </Container>
    </div>
  )
}

/**
 * Imagens reais das cidades para `background: 'videoSequence'`, servidas de
 * `public/hero/`. Recife e Belém: Romerito Pontes (Pexels 39170241 e 40889187);
 * João Pessoa: BANDEIRADRONES (Pixabay 356636); Campina Grande: a foto CC BY de
 * `content/creditos.ts`, com água, nuvens e câmera em movimento: não há
 * vídeo livre da cidade. Os
 * `/hero/<cidade>.mp4` sem prefixo são das landings (`CityLanding`).
 */
const HERO_SEQUENCE = [
  '/hero/home-recife.mp4',
  '/hero/home-joao-pessoa.mp4',
  '/hero/home-campina-grande.mp4',
  '/hero/home-belem.mp4',
]

/** Primeiro frame de `home-recife.mp4`, para o hero não abrir preto. */
const HERO_POSTER = '/hero/home-poster.webp'

/**
 * Fiel a `.hero`/`.hero-video`/`.hero-layout` de `_reference/index.html`:
 * `Section` full-bleed (padding-block zerado via `!py-0`, já que o próprio
 * ref sobrescreve `section{padding-block:var(--section)}` com uma regra mais
 * específica), vídeo de fundo com `poster`, ou — sem vídeo — a imagem de
 * `poster` via `ImageMedia` cobrindo o fundo. Headline por caractere via
 * `Chars` (`data-chars`, semog.js:49-87); eyebrow/lead/CTAs entram com fade
 * escalonado via `Fade` (`data-fade` + `data-fade-delay`, semog.js:88-93 —
 * lead 800ms, CTAs 1200ms como no ref `_reference/index.html:494-503`). CTAs
 * via `Button` (primary já é magnético).
 *
 * Quando `tag` está preenchido, lead+CTAs entram na coluna esquerda de um
 * `.hero-grid` de 2 colunas e a coluna direita (`.hero-tagcol`) recebe o chip
 * de vidro `.hero-tagbox` (fade 1400ms, como `_reference/index.html:505-506`).
 * Sem `tag`, o layout permanece de 1 coluna (comportamento anterior).
 *
 * `proofItems` (a faixa de prova — nota do app, nº de condomínios etc.)
 * disputa o mesmo canto que `tag`: com a faixa preenchida, a `.hero-tagbox`
 * some (quatro números verificáveis valem mais que três substantivos) e a
 * `ProofBar` renderiza colada no rodapé da `Section`, acima do scrim. Sem
 * `proofItems`, `tag` continua funcionando como antes.
 *
 * `priceChip` (só com `video`) reproduz o hero `.g-hero`/`.g-price` de
 * `_reference/garante.html:59-104` (estilo inline da própria página): liga a
 * classe `g-hero` (overlay `::after` em gradiente, distinto do `.hero` sem
 * overlay da home) e troca subhead/CTAs para dentro de uma `.row` — docked à
 * esquerda — ao lado do chip de vidro `.g-price` (valor em `--grad-ice` +
 * legenda), docked à direita. Também troca o `h1` para o clamp maior de
 * `.g-hero h1` (`clamp(3rem,8.5vw,7.5rem)`, `max-width:12ch`,
 * `letter-spacing:-0.02em`) — bem maior que o `.hero h1` genérico da home
 * (`clamp(2.6rem,6.4vw,5.8rem)`), por isso quebra em 2 linhas num headline
 * curto como "Inadimplência zero.". Sem `priceChip`, o hero de vídeo mantém
 * o comportamento anterior (subhead/CTAs empilhados, sem overlay, `h1`
 * genérico).
 *
 * `pageHeroOverlay` (sem efeito com `video`) troca o tratamento acima pelo
 * `.page-hero`/`.page-hero .bg`/`.page-hero::after` do ref (ex.:
 * `_reference/solucoes.html:87-107`, `_reference/administracao-de-
 * condominios.html:61-77`): altura reduzida em vez de 100dvh, `poster` com
 * opacidade e recorte próprios, e um gradiente escuro por cima para dar
 * contraste ao texto — cada página tem seus próprios números (ver
 * `pageHeroMinHeight`/`pageHeroPosterOpacity`/`pageHeroBgPosition`/
 * `pageHeroGradient`, documentados em `Hero/config.ts`), aplicados via
 * `style` (não dá pra gerar classe Tailwind estática a partir de valor
 * dinâmico do CMS). Sem `poster` (ex.: `_reference/blog.html:37-46`,
 * `_reference/contato.html:77-87` — `.page-hero` lá é só gradiente, sem
 * `.bg`/imagem nenhuma), `hasPosterImage` fica `false`: nem `<ImageMedia>`
 * nem o `div` de overlay são renderizados, e `pageHeroGradient` vira
 * diretamente o `background` do próprio `Section` (o gradiente É o fundo,
 * não uma camada por cima de foto). `pageHeroPaddingBottom` reproduz o 2º
 * valor de `padding-block` do `.page-hero` (varia por página, sem efeito
 * fora de `pageHeroOverlay`).
 *
 * `pageHeroHeadlineMaxWidth` (quando preenchido) vira `max-width` inline do
 * `h1` em QUALQUER hero — não só `pageHeroOverlay` — fiel ao `ch` próprio de
 * `.hero h1`/`.page-hero h1` do ref por página (a classe fixa `max-w-4xl`
 * que existia aqui pro hero genérico foi removida: `.hero h1` da home não
 * tem `max-width` nenhum no ref, só `font-size`/`letter-spacing`). O hero
 * com `priceChip` já tem seu `max-w-[12ch]` fiel a `.g-hero h1` hardcoded
 * abaixo — nunca precisa do campo.
 *
 * `background === 'gradient'` (ex.: hero da home, `src/seed/home.ts`) troca
 * a camada de fundo pelo `GradientBackground` original em
 * `src/motion/GradientBackground.tsx` (aurora animada em canvas, reativa ao
 * mouse, paleta navy/ice) no lugar do vídeo/poster — com um scrim
 * (`GRADIENT_OVERLAY`, acima) por cima pra manter headline/tagbox legíveis.
 * Qualquer outro valor (inclusive vazio, dos heróis já existentes antes
 * deste campo) preserva o comportamento anterior: vídeo, `pageHeroOverlay`,
 * ou navy sólido.
 */
export function HeroBlock({
  eyebrow,
  headline,
  subhead,
  tag,
  proofItems,
  video,
  poster,
  background,
  pageHeroOverlay,
  pageHeroMinHeight,
  pageHeroPosterOpacity,
  pageHeroBgPosition,
  pageHeroGradient,
  pageHeroPaddingBottom,
  pageHeroHeadlineMaxWidth,
  ctas,
  priceChip,
}: HeroBlockType) {
  const videoUrl = mediaUrl(video)
  const posterUrl = mediaUrl(poster)
  const posterMedia = poster && typeof poster === 'object' ? poster : undefined
  const isGradient = background === 'gradient'
  const isVideoSequence = background === 'videoSequence'
  const isPageHero = !videoUrl && !!pageHeroOverlay
  // Sem `poster`, não há imagem/overlay pra desenhar — `.page-hero` fiel a
  // `_reference/blog.html:37-46`/`_reference/contato.html:77-87` é só um
  // gradiente puro (`pageHeroGradient` vira o `background` do próprio
  // `Section`, não um `::after` por cima de imagem).
  const hasPosterImage = isPageHero && !!posterMedia
  const minHeight = pageHeroMinHeight || '74dvh'
  const posterOpacity = pageHeroPosterOpacity ?? 0.5
  const bgPosition = pageHeroBgPosition || 'center 65%'
  const gradient =
    pageHeroGradient ||
    'linear-gradient(180deg, rgba(5,8,26,0.55) 0%, rgba(10,16,46,0.3) 50%, var(--color-navy-900) 100%)'
  const paddingBottom = pageHeroPaddingBottom || 'clamp(3rem, 6vw, 4.5rem)'

  const subheadAndCtas = (
    <>
      {subhead && (
        <Fade
          as="p"
          delay={800}
          className="mb-[1.6rem] max-w-[52ch] text-lead text-silver-100 [text-shadow:0_1px_24px_rgba(5,8,26,0.5)]"
        >
          {subhead}
        </Fade>
      )}
      {ctas && ctas.length > 0 && (
        <Fade delay={1200} className="flex flex-wrap gap-4">
          {ctas.map((cta) => (
            <Button
              key={cta.id ?? cta.label}
              href={cta.href}
              variant={cta.variant ?? 'primary'}
              size="lg"
              withArrow
            >
              {cta.label}
            </Button>
          ))}
        </Fade>
      )}
    </>
  )

  const hasPriceChip = !!videoUrl && !!priceChip?.value

  // A faixa de prova e a tagbox disputam o mesmo canto do hero; com prova
  // preenchida, a tagbox sai.
  const proof = proofItems && proofItems.length > 0 ? proofItems : null
  const showTag = !proof && !!tag

  return (
    <Section
      className={`overflow-hidden !py-0 bg-navy-950 ${hasPriceChip ? 'g-hero' : ''} ${isVideoSequence ? 'abertura' : ''}`}
      style={
        isPageHero
          ? { minHeight, ...(hasPosterImage ? {} : { background: gradient }) }
          : { minHeight: '100dvh' }
      }
    >
      {isGradient ? (
        <GradientBackground className="absolute inset-0 z-[1]" />
      ) : isVideoSequence ? (
        <VideoSequenceBackground
          className="absolute inset-0 z-[1]"
          videos={HERO_SEQUENCE}
          poster={HERO_POSTER}
        />
      ) : videoUrl ? (
        <video
          autoPlay
          loop
          muted
          playsInline
          poster={posterUrl}
          className="absolute inset-0 z-[1] h-full w-full object-cover"
        >
          <source src={videoUrl} type="video/mp4" />
        </video>
      ) : (
        hasPosterImage &&
        posterMedia && (
          <ImageMedia
            resource={posterMedia}
            fill
            priority
            // É o elemento de LCP das páginas com `pageHeroOverlay` (medido em
            // produção, mobile com rede e CPU limitadas, 11/09/2026: `/solucoes`
            // 3,6 s e `/semog` 3,1 s, os dois no `<img>` do hero). Ver a doc do
            // prop em `ImageMedia`.
            fetchPriority="high"
            className="absolute inset-0 z-[1] object-cover"
            style={{ objectPosition: bgPosition, opacity: posterOpacity }}
          />
        )
      )}
      {isGradient && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2]"
          style={{ background: GRADIENT_OVERLAY }}
        />
      )}
      {isVideoSequence && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2]"
          style={{ background: VIDEO_SEQUENCE_OVERLAY }}
        />
      )}
      {hasPosterImage && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2]"
          style={{ background: gradient }}
        />
      )}
      {/*
        Wrapper flex-column local ao Hero (não é o `Container` da UI, que só
        cuida de max-width/gutter) — o `min-height` que antes vivia direto no
        `Container` sobe pra cá, e o `Container` vira `flex-1` (ocupa o
        espaço que sobrar). Sem isso, uma `ProofBar` teria que disputar
        altura via `position: absolute`, sobrepondo subhead/CTAs em vez de
        empurrá-los pra cima — no grid de 2 colunas do mobile (`@media
        max-width:820px` em `theme.css`), a faixa fica mais alta e SEM esse
        wrapper ela cobriria o botão. Com `flex-1`, o conteúdo sempre recebe
        exatamente o espaço que sobra acima da faixa, em qualquer tamanho.
        Sem `proofItems`, o wrapper tem um único filho (`Container` com
        `flex-1`) e o resultado é idêntico ao layout anterior (`Container`
        ocupava `min-height` inteiro sozinho).
      */}
      <div
        className="relative z-[3] flex flex-col"
        style={{ minHeight: isPageHero ? minHeight : '100dvh' }}
      >
        <Container
          className={`flex flex-1 flex-col justify-end pt-[110px] ${
            isPageHero ? '' : 'pb-[clamp(3rem,5vw,4.5rem)]'
          }`}
          style={isPageHero ? { paddingBottom } : undefined}
        >
          {eyebrow && (
            <Fade delay={600}>
              <Eyebrow>{eyebrow}</Eyebrow>
            </Fade>
          )}
          <Chars
            as="h1"
            className={
              hasPriceChip
                ? 'mb-[1.2rem] max-w-[12ch] text-[clamp(3rem,8.5vw,7.5rem)] tracking-normal [text-shadow:0_2px_48px_rgba(5,8,26,0.5)]'
                : 'mb-[1.4rem] text-[clamp(2.6rem,6.4vw,5.8rem)] tracking-normal [text-shadow:0_2px_40px_rgba(5,8,26,0.45)]'
            }
            style={pageHeroHeadlineMaxWidth ? { maxWidth: pageHeroHeadlineMaxWidth } : undefined}
          >
            {headline}
          </Chars>
          {hasPriceChip ? (
            <div className="row">
              <div>{subheadAndCtas}</div>
              <Fade delay={1500} duration={1000} className="g-price liquid-glass">
                <span className="n">{priceChip?.value}</span>
                {priceChip?.label && <small>{priceChip.label}</small>}
              </Fade>
            </div>
          ) : showTag ? (
            <div className="hero-grid">
              <div>{subheadAndCtas}</div>
              <div className="hero-tagcol">
                <Fade delay={1400} duration={1000}>
                  <div className="hero-tagbox liquid-glass">{tag}</div>
                </Fade>
              </div>
            </div>
          ) : (
            subheadAndCtas
          )}
        </Container>
        {proof && <ProofBar items={proof} />}
      </div>
    </Section>
  )
}
