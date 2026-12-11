import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { compile } from '@mdx-js/mdx'
import matter from 'gray-matter'

// Workers proíbe new Function usado pelo next-mdx-remote. Compila o conteúdo
// confiável do repositório no build; nada é compilado a partir de input público.
const destino = path.resolve('.generated/mdx')
await rm(destino, { recursive: true, force: true })
await mkdir(destino, { recursive: true })
const arquivos = { blog: {}, legal: {} }
const imports = []
const entradas = []
let indice = 0
for (const grupo of ['blog', 'legal']) {
  const pasta = path.resolve('content', grupo)
  for (const nome of (await readdir(pasta)).filter((nome) => nome.endsWith('.mdx')).sort()) {
    const raw = await readFile(path.join(pasta, nome), 'utf8')
    arquivos[grupo][nome] = raw
    const corpo = matter(raw).content.trim()
    const componente = `Conteudo${indice++}`
    const compilado = await compile(corpo, { outputFormat: 'program' })
    await writeFile(path.join(destino, `${componente}.js`), String(compilado))
    imports.push(`import ${componente} from './${componente}.js'`)
    entradas.push(`${JSON.stringify(corpo)}: ${componente}`)
  }
}
await writeFile(path.join(destino, 'fontes.json'), `${JSON.stringify(arquivos, null, 2)}\n`)
await writeFile(
  path.join(destino, 'index.ts'),
  `import type { ComponentType } from 'react'\nimport type { MDXComponents } from 'mdx/types'\n${imports.join('\n')}\nexport const mdxPorCorpo: Record<string, ComponentType<{ components?: MDXComponents }>> = {\n${entradas.join(',\n')}\n}\n`,
)
console.info(`[conteudo] ${indice} documentos MDX compilados`)
