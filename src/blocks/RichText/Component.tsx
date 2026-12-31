import type { ReactNode } from 'react'
import { StaticMdx } from '@/components/StaticMdx'
import { Container } from '@/components/ui/Container'
import type { RichTextBlock as RichTextBlockType } from '@/types/blocks'

const ancora = (titulo: string) =>
  titulo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/**
 * Renderiza o `body` em MDX pré-compilado por `scripts/build-mdx.mjs`, sem geração de código em
 * runtime (proibida no Workers). Com `legal`, a página ganha um índice montado dos próprios `##`
 * do texto; os títulos do jurídico são texto puro, e é isso que garante a mesma âncora nos dois.
 */
export function RichTextBlock({ body, legal }: RichTextBlockType) {
  if (!body) return null
  if (legal) {
    const titulos = [...body.matchAll(/^## (.+)$/gm)].map(([, titulo]) => titulo.trim())
    return (
      <section className="legal-body legal-folha sec-light">
        <Container>
          <nav className="legal-indice" aria-label="Nesta página">
            <ul>
              {titulos.map((titulo) => (
                <li key={titulo}>
                  <a href={`#${ancora(titulo)}`}>{titulo.replace(/^\d+\.\s*/, '')}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="wrap">
            <StaticMdx
              source={body}
              components={{
                h2: ({ children }: { children?: ReactNode }) => (
                  <h2 id={ancora(String(children))}>{children}</h2>
                ),
              }}
            />
          </div>
        </Container>
      </section>
    )
  }
  return (
    <Container>
      <StaticMdx source={body} />
    </Container>
  )
}
