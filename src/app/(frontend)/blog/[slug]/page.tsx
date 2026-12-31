import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { Capa, temFotoDeCidade } from '@/components/blog/Capa'
import { Cartao, paraCartao } from '@/components/blog/Cartao'
import { Indice } from '@/components/blog/Indice'
import { PostImage } from '@/components/blog/PostImage'
import { PostVideo } from '@/components/blog/PostVideo'
import { StaticMdx } from '@/components/StaticMdx'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { ancora, subtitulos } from '@/lib/ancoras'
import { getPostBySlug, getRelatedPosts, getSiteSettings } from '@/lib/content'
import { buildMetadata, getPostJsonLd } from '@/lib/seo'

export const revalidate = 3600

/**
 * Componentes disponíveis dentro de um post `.mdx` (27/08/2026). Até aqui o
 * `MDXRemote` rodava sem `components`, então nenhuma tag JSX maiúscula
 * funcionava no corpo — só markdown puro.
 *
 * O mapa é deliberadamente mínimo. Cada componente aqui vira contrato público
 * do conteúdo: um post que usa `<PostVideo />` quebra o build se o componente
 * sair, e quem escreve MDX não vê o TypeScript reclamar antes disso. Só entra
 * o que o markdown não consegue expressar — vídeo e foto com legenda são os
 * casos (o `![]()` do markdown não rende `<figure>`/`<figcaption>` nem passa
 * pelo `next/image`); título, lista e citação não são.
 */
function Subtitulo({ children }: { children?: ReactNode }) {
  return <h2 id={typeof children === 'string' ? ancora(children) : undefined}>{children}</h2>
}

const MDX_COMPONENTS = { PostVideo, PostImage, h2: Subtitulo }

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const path = `blog/${slug}`
  try {
    const [post, settings] = await Promise.all([getPostBySlug(slug), getSiteSettings()])
    if (!post) {
      // Canonical e openGraph são omitidos intencionalmente: um 404 não deve emitir canonical apontando para si ou OG image.
      return { title: 'Página não encontrada — Semog', description: undefined }
    }
    // O `<head>` do post prefere o `meta` do frontmatter e só cai em
    // `title`/`excerpt` (o H1 e o texto dos cards) quando ele não existe — sem
    // nada disso, todos os posts herdariam a MESMA descrição genérica do site
    // (`defaultDescription`), que é o que derruba o CTR na busca.
    //
    // O sufixo " | Semog" que ficava aqui saiu: ele ocupava ~80px em Arial
    // 20px e, como o Google corta pelo fim, era sempre a primeira coisa a
    // sumir — custava o espaço e nunca aparecia. Sem ele, 3 dos 12 títulos já
    // param de ser cortados; os outros 9 trazem `meta.title` próprio.
    return buildMetadata({
      doc: {
        title: post.title,
        meta: {
          title: post.meta?.title ?? post.title,
          description: post.meta?.description ?? post.excerpt,
        },
      },
      settings,
      path,
      ogType: 'article',
    })
  } catch {
    // DB indisponível — não derruba o render, cai no fallback embutido em `buildMetadata`.
    return buildMetadata({ doc: null, settings: null, path, ogType: 'article' })
  }
}

function formatDate(date?: string | null): string | null {
  if (!date) return null
  return new Date(date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden="true">
    <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const Seta = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/**
 * Página do artigo: abertura escura com a capa, resumo antes do texto
 * (`post.keyTakeaways`), corpo em MDX com o índice ao lado, convite e
 * "Continue lendo" (`getRelatedPosts`, mesma categoria e depois recentes).
 */
export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()

  const date = formatDate(post.date)
  const takeaways = post.keyTakeaways ?? []
  const related = await getRelatedPosts(post.category, post.slug, 3)
  const jsonLd = getPostJsonLd(post)
  const capaIlustrada = temFotoDeCidade(post.slug)
  const incorporadora = post.category === 'incorporadoras'

  return (
    <>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD serializado por nós, a partir do frontmatter do post
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="artigo-abre">
        <Container>
          <div className="artigo-abre-grade">
            <div>
              <Link href="/blog" className="article-back">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Blog
              </Link>
              <h1>{post.title}</h1>
              <p className="article-meta">
                {[
                  post.categoryTitle,
                  date,
                  post.readingTime && `${post.readingTime} min de leitura`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <Capa
              slug={post.slug}
              imagem={post.heroImage}
              sizes="(min-width: 1000px) 46vw, 100vw"
              prioridade
            />
          </div>
        </Container>
      </header>

      <Section light className="artigo-texto">
        <Container>
          <div className="artigo-colunas">
            <Indice itens={subtitulos(post.body)} />
            <div className="artigo-corpo">
              {takeaways.length > 0 && (
                <aside className="article-resumo">
                  <h2>Em resumo</h2>
                  <ul>
                    {takeaways.map((point) => (
                      <li key={point}>
                        <CheckIcon />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}
              <div className="article-body">
                <StaticMdx source={post.body} components={MDX_COMPONENTS} />
              </div>
              {capaIlustrada && (
                <p className="artigo-credito">Imagem da capa ilustrativa, criada com IA.</p>
              )}
            </div>
          </div>
        </Container>
      </Section>

      <section className="artigo-convite">
        <Container>
          <h2>
            {incorporadora
              ? 'Tem lançamento no radar?'
              : 'Quer uma proposta para o seu condomínio?'}
          </h2>
          <Link
            href={incorporadora ? '/incorporadoras#proposta' : '/proposta'}
            className="article-cta__btn"
          >
            {incorporadora ? 'Falar sobre o empreendimento' : 'Pedir proposta'}
            <Seta />
          </Link>
        </Container>
      </section>

      {related.length > 0 && (
        <Section light className="artigo-mais">
          <Container>
            <div className="article-related-head">
              <h2 className="text-h2">Continue lendo</h2>
              <Link href="/blog" className="article-all">
                Ver todos os artigos
              </Link>
            </div>
            <ul className="posts">
              {related.map((outro) => (
                <li key={outro.slug} data-colunas={related.length}>
                  <Cartao post={paraCartao(outro)} />
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}
    </>
  )
}
