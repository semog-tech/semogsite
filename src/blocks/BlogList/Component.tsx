import { categories } from '@/../content/blog/categories'
import { paraCartao } from '@/components/blog/Cartao'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { getRecentPosts } from '@/lib/content'
import type { BlogListBlock as BlogListBlockType } from '@/types/blocks'
import { Grade } from './Grade'

/**
 * Grade do índice do blog. `excludePost` tira o destaque de um `BlogFeatured`
 * logo acima; `limit` corta nos N mais recentes e, omitido, traz todos (o
 * índice depende disso, ver `content/pages/blog.ts`); `tightTop` zera o
 * padding-top quando este bloco continua a seção clara do destaque.
 */
export async function BlogListBlock({ title, limit, excludePost, tightTop }: BlogListBlockType) {
  const posts = await getRecentPosts(limit ?? undefined, excludePost ?? undefined)
  if (posts.length === 0) return null
  const assuntos = categories.filter((c) => posts.some((post) => post.category === c.slug))

  return (
    <Section light className={`blog-lista ${tightTop ? '!pt-0' : ''}`}>
      <Container>
        {title && <h2 className="text-h2">{title}</h2>}
        <Grade posts={posts.map(paraCartao)} assuntos={assuntos} />
      </Container>
    </Section>
  )
}
