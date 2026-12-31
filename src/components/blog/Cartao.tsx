import type { PostData } from '@/lib/blog'
import { AoVer } from '@/motion/AoVer'
import { Capa } from './Capa'

/** O que o cartão usa de um post: o corpo do artigo não vai para o navegador. */
export type PostDoCartao = Pick<
  PostData,
  'slug' | 'title' | 'category' | 'categoryTitle' | 'readingTime' | 'heroImage'
>

export function paraCartao(post: PostData): PostDoCartao {
  const { slug, title, category, categoryTitle, readingTime, heroImage } = post
  return { slug, title, category, categoryTitle, readingTime, heroImage }
}

export function Cartao({ post }: { post: PostDoCartao }) {
  return (
    <AoVer className="post-anima">
      <a href={`/blog/${post.slug}`} className="post">
        <Capa slug={post.slug} imagem={post.heroImage} sizes="(min-width: 900px) 50vw, 100vw" />
        <h3>{post.title}</h3>
        <p className="post-meta">
          {[post.categoryTitle, post.readingTime && `${post.readingTime} min de leitura`]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </a>
    </AoVer>
  )
}
