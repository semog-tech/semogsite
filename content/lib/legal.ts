/**
 * Lê uma página legal (`privacidade`/`termos`) de `content/legal/*.mdx`
 * (frontmatter + corpo) — Task 3 da migração do blog: substitui o builder
 * de lexical (`legalRichText`, removido) por uma leitura direta do MDX
 * (mesmo padrão de `src/lib/blog.ts`, gray-matter, sem banco). O build empacota
 * as fontes em `.generated/mdx/fontes.json`, sem leitura de disco no Worker. Vive em
 * `content/lib` (não `src/lib`) porque só `content/pages/privacidade.ts`/
 * `termos.ts` consomem isto — dado de página estática, não a camada de
 * posts do blog.
 */
import matter from 'gray-matter'
import fontes from '../../.generated/mdx/fontes.json'

export interface LegalPage {
  title: string
  updatedText: string
  body: string
}

export function getLegalPage(slug: 'privacidade' | 'termos'): LegalPage {
  const raw = fontes.legal[`${slug}.mdx`]
  const { data, content } = matter(raw)
  return {
    title: String(data.title),
    updatedText: String(data.updatedText),
    body: content.trim(),
  }
}
