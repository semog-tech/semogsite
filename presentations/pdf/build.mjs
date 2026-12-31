// Gera os PDFs públicos das apresentações: `pnpm presentations:pdf`.
//
// Com PROVA=<pasta>, grava também uma imagem por página. Usa o Chrome instalado na máquina e
// não roda na CI: os PDFs prontos ficam versionados em `public/apresentacoes-comerciais/`.
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import sharp from 'sharp'
import condominios from './deck-condominios.mjs'
import construtoras from './deck-construtoras.mjs'

const AQUI = fileURLToPath(new URL('.', import.meta.url))
const RAIZ = join(AQUI, '../..')
const base64 = (caminho) => readFileSync(caminho).toString('base64')
const FONTES = [
  ['Clash Display', 500, 'clash-display-500'],
  ['Clash Display', 600, 'clash-display-600'],
  ['Satoshi', 400, 'satoshi-400'],
  ['Satoshi', 500, 'satoshi-500'],
  ['Satoshi', 700, 'satoshi-700'],
]
const css =
  FONTES.map(
    ([familia, peso, arquivo]) =>
      `@font-face{font-family:'${familia}';font-weight:${peso};src:url(data:font/woff2;base64,${base64(join(RAIZ, `src/fonts/files/${arquivo}.woff2`))}) format('woff2')}`,
  ).join('\n') + readFileSync(join(AQUI, 'base.css'), 'utf8')
const logoBranco = readFileSync(join(AQUI, 'semog-logo.svg'), 'utf8')
const logoAzul = logoBranco.replaceAll('fill="white"', 'fill="#1B2D70"')
const qr = readFileSync(join(AQUI, 'qr-proposta.svg'), 'utf8')
// O Chrome guarda WebP sem compressão no PDF e JPEG como está: em JPEG o arquivo fica leve.
const fotos = new Map()
for (const nome of [
  'recife-boa-viagem-hora-azul',
  'campina-grande-hora-azul-larga',
  'recife-hora-azul',
  'joao-pessoa-hora-azul',
  'campina-grande-hora-azul',
  'belem-hora-azul',
]) {
  const jpeg = await sharp(join(RAIZ, `public/media/cidades/${nome}.webp`))
    .resize({ width: 1920, withoutEnlargement: true })
    .jpeg({ quality: 84 })
    .toBuffer()
  fotos.set(nome, `data:image/jpeg;base64,${jpeg.toString('base64')}`)
}
const foto = (nome) => {
  const dados = fotos.get(nome)
  if (!dados) throw new Error(`Foto não preparada: ${nome}`)
  return dados
}

const navegador = await chromium.launch({ channel: 'chrome' })
try {
  for (const deck of [condominios, construtoras]) {
    const urlApresentacao = `https://www.semog.com.br/para-${deck.slug}`
    const paginas = deck.slides.map((slide, i) => {
      const contexto = {
        n: i + 1,
        claro: slide.cls.includes('bg-light'),
        logoBranco,
        logoAzul,
        urlApresentacao,
        enderecoApresentacao: urlApresentacao.replace('https://www.', ''),
        qr: () => qr,
        foto,
      }
      return `<section class="slide ${slide.cls}">${slide.html(contexto)}</section>`
    })
    const pagina = await navegador.newPage({ viewport: { width: 1920, height: 1080 } })
    await pagina.setContent(
      `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${deck.titulo}</title><style>${css}</style></head><body>${paginas.join('')}</body></html>`,
    )
    await pagina.evaluate(() => document.fonts.ready)
    // Texto que sai da página ou cobre outro texto reprova a geração.
    const problemas = await pagina.evaluate(() =>
      [...document.querySelectorAll('.slide')].flatMap((slide, i) => {
        const s = slide.getBoundingClientRect()
        const caixas = [...slide.querySelectorAll('h1,h2,h3,p')].map((el) => {
          const faixa = document.createRange()
          faixa.selectNodeContents(el)
          return { r: faixa.getBoundingClientRect(), txt: el.textContent.slice(0, 40) }
        })
        return caixas.flatMap((a, k) => [
          ...(a.r.left < s.left || a.r.right > s.right || a.r.bottom > s.bottom
            ? [`${i + 1}: fora da página: ${a.txt}`]
            : []),
          ...caixas
            .slice(k + 1)
            .filter(
              (b) =>
                Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 2 &&
                Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 6,
            )
            .map((b) => `${i + 1}: "${a.txt}" cobre "${b.txt}"`),
        ])
      }),
    )
    if (process.env.PROVA) {
      mkdirSync(process.env.PROVA, { recursive: true })
      const slides = await pagina.$$('.slide')
      for (const [i, slide] of slides.entries()) {
        const nome = `${deck.slug}-${String(i + 1).padStart(2, '0')}.png`
        await slide.screenshot({ path: join(process.env.PROVA, nome) })
      }
    }
    if (problemas.length) {
      console.error(`${deck.slug}:\n${problemas.join('\n')}`)
      process.exitCode = 1
      continue
    }
    await pagina.pdf({
      path: join(RAIZ, `public/apresentacoes-comerciais/semog-${deck.slug}.pdf`),
      preferCSSPageSize: true,
      printBackground: true,
      tagged: true,
    })
    console.info(`${deck.slug}: ${deck.slides.length} páginas`)
  }
} finally {
  await navegador.close()
}
