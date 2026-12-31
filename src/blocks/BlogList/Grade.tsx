'use client'

import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Cartao, type PostDoCartao } from '@/components/blog/Cartao'
import { colunasDosCartoes } from '@/lib/gradeDoBlog'

/**
 * Grade com filtro por assunto. Todos os artigos ficam no HTML, filtrados ou
 * não: o índice é o que dá link interno a cada um deles.
 */
export function Grade({
  posts,
  assuntos,
}: {
  posts: PostDoCartao[]
  assuntos: { slug: string; title: string }[]
}) {
  const [assunto, setAssunto] = useState<string | null>(null)
  const visiveis = posts.filter((post) => !assunto || post.category === assunto)
  const colunas = colunasDosCartoes(visiveis.length)

  function escolhe(novo: string | null) {
    const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (parado || !document.startViewTransition) return setAssunto(novo)
    document.startViewTransition(() => flushSync(() => setAssunto(novo)))
  }

  return (
    <>
      {/* biome-ignore lint/a11y/useSemanticElements: fieldset traz borda e legenda próprias; aqui é uma barra de botões */}
      <div className="assuntos" role="group" aria-label="Filtrar por assunto">
        {[{ slug: null, title: 'Todos' }, ...assuntos].map(({ slug, title }) => (
          <button
            key={title}
            type="button"
            aria-pressed={assunto === slug}
            onClick={() => escolhe(slug)}
          >
            {title}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {assunto ? `${visiveis.length} artigos neste assunto` : ''}
      </p>
      <ul className="posts">
        {posts.map((post) => {
          const lugar = visiveis.indexOf(post)
          return (
            <li key={post.slug} hidden={lugar < 0} data-colunas={colunas[lugar]}>
              <Cartao post={post} />
            </li>
          )
        })}
      </ul>
    </>
  )
}
