import { Capa } from '@/components/blog/Capa'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { getPostBySlug } from '@/lib/content'
import type { BlogFeaturedBlock as BlogFeaturedBlockType } from '@/types/blocks'

/**
 * Artigo em destaque: o cartão sobe por cima da abertura escura e emenda as
 * duas seções. `post` é o slug; o conteúdo vem sempre do MDX.
 */
export async function BlogFeaturedBlock({ post: slug }: BlogFeaturedBlockType) {
  const post = await getPostBySlug(slug)
  if (!post) return null

  return (
    <Section light className="blog-destaque !pt-0 !pb-0">
      <Container>
        <a href={`/blog/${post.slug}`} className="featured">
          <Capa
            slug={post.slug}
            imagem={post.heroImage}
            sizes="(min-width: 900px) 60vw, 100vw"
            prioridade
          />
          <div className="featured-texto">
            <h2>{post.title}</h2>
            <p>
              {[post.categoryTitle, post.readingTime && `${post.readingTime} min de leitura`]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <span className="featured-ler">
              Ler o artigo
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        </a>
      </Container>
    </Section>
  )
}
