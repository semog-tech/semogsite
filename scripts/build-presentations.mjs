import { readFile, writeFile } from 'node:fs/promises'

// Template único da apresentação aprovada. Não copia o repositório de pesquisa.
const publics = {
  condominios: {
    title: 'Semog para síndicos e conselhos | Administração de condomínios',
    description:
      'O síndico decide. A Semog prepara, executa e registra: auxílio administrativo, contas, pessoas e manutenção planejada. Conheça nossa atuação.',
    label: 'Condominios',
  },
  construtoras: {
    title: 'Semog para construtoras | Do projeto à rotina do condomínio',
    description:
      'Apoio administrativo à implantação e à rotina do condomínio, com escopo e cronograma por empreendimento. Conheça o papel da Semog e o da construtora.',
    label: 'Construtoras',
  },
}
const template = await readFile(new URL('../presentations/template.html', import.meta.url), 'utf8')
for (const [publico, content] of Object.entries(publics)) {
  const values = {
    PUBLIC: publico,
    TITLE: content.title,
    DESCRIPTION: content.description,
    PDF_LABEL: content.label,
  }
  for (const audience of Object.keys(publics)) {
    values[`HIDDEN_${audience}`] = audience === publico ? '' : 'hidden'
    values[`CURRENT_${audience}`] = audience === publico ? 'page' : 'false'
  }
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in values)) throw new Error(`Variável desconhecida: ${key}`)
    return values[key]
  })
  const destination = new URL(`../public/apresentacoes-comerciais/${publico}.html`, import.meta.url)
  if (process.argv.includes('--check')) {
    if ((await readFile(destination, 'utf8')) !== html) {
      throw new Error(`Apresentação desatualizada: ${publico}; rode pnpm presentations:build`)
    }
  } else {
    await writeFile(destination, html)
  }
}
console.info('[apresentações] Duas entradas conferidas a partir do template único')
