/** `id` de um subtítulo, para o índice do artigo e o `<h2>` chegarem ao mesmo valor. Sem número no começo. */
export function ancora(titulo: string): string {
  return titulo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^[0-9-]+|-$/g, '')
}

/** Os subtítulos (`## `) de um corpo em MDX, na ordem. */
export function subtitulos(corpo: string): { id: string; titulo: string }[] {
  return [...corpo.matchAll(/^## (.+)$/gm)].map(([, bruto]) => {
    const titulo = bruto.trim()
    return { id: ancora(titulo), titulo }
  })
}
