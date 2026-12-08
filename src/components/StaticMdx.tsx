import type { MDXComponents } from 'mdx/types'
import { mdxPorCorpo } from '../../.generated/mdx'

/** Somente conteúdo do repositório, compilado antes do Next; sem eval no Worker. */
export function StaticMdx({ source, components }: { source: string; components?: MDXComponents }) {
  const Conteudo = mdxPorCorpo[source.trim()]
  if (!Conteudo) throw new Error('Conteúdo MDX ausente do build; gere o conteúdo novamente')
  return <Conteudo components={components} />
}
