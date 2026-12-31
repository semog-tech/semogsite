// Desenhos vetoriais dos PDFs. Os figurativos são as mesmas peças das apresentações online,
// exportadas em `arte-site/` nos climas noite e claro; `peca()` só enquadra. São ilustrações:
// nada aqui é tela real, planta real nem dado de condomínio.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ARTE_SITE = join(dirname(fileURLToPath(import.meta.url)), 'arte-site')
const lidas = new Map()

/** Linha de rota e guia pontilhado das cenas por etapas: ligam uma estação à outra no site e
 * ficam soltos quando a peça é recortada. */
export const ROTA = /stroke-dasharray="(2px, 12px|[\d.]+ [\d.]+)"/

/**
 * Peça do site enquadrada no slide. `nome` é o arquivo de fonte/arte-site sem o clima; `clima` é
 * 'noite' (slide escuro) ou 'claro'. `vb` é o recorte em coordenadas da peça ("x y w h"; sem ele,
 * a peça inteira). Informe `x`, `y` e `w` em pixels do slide; a altura sai da proporção do recorte.
 * `tirar` remove traços e rótulos cujo código casa com alguma das expressões; `semTexto` tira os rótulos
 * da peça, para o slide pôr os seus em tamanho de leitura; `trocar` substitui o texto de um
 * rótulo ([de, para]) e falha se o rótulo sumir do site.
 */
export function peca(nome, clima, { x, y, w, vb, tirar = [], semTexto = false, trocar = [] }) {
  const arq = `${nome}.${clima}.svg`
  if (!lidas.has(arq)) lidas.set(arq, readFileSync(join(ARTE_SITE, arq), 'utf8').replace(/Saira|Inter/g, 'Satoshi'))
  const svg = lidas.get(arq)
  const abre = svg.match(/^<svg[^>]*viewBox="([^"]+)"[^>]*>/)
  if (!abre) throw new Error(`Peça sem viewBox: ${arq}`)
  let miolo = svg.slice(abre[0].length, svg.lastIndexOf('</svg>'))
  if (semTexto) miolo = miolo.replace(/<text[^>]*>[^<]*<\/text>/g, '')
  if (tirar.length) miolo = miolo.replace(/<(path|rect|circle)[^>]*\/>|<text[^>]*>[^<]*<\/text>/g, (el) => (tirar.some((r) => r.test(el)) ? '' : el))
  for (const [de, para] of trocar) {
    if (!miolo.includes(`>${de}<`)) throw new Error(`Rótulo "${de}" não existe mais em ${arq}`)
    miolo = miolo.replace(`>${de}<`, `>${para}<`)
  }
  const caixa = vb || abre[1]
  const [, , vw, vh] = caixa.split(/\s+/).map(Number)
  const h = (w * vh) / vw
  return `<svg class="peca" x="${x}" y="${y}" width="${w}" height="${h.toFixed(1)}" viewBox="${caixa}" preserveAspectRatio="xMidYMid meet">${miolo}</svg>`
}

export const P = (d, cls = 'l') => `<path class="${cls}" d="${d}"/>`
export const R = (x, y, w, h, r = 0, cls = 'f') => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`
export const C = (x, y, r, cls = 'f') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`
/** Texto da arte. `a` é a âncora (middle, end); `px` troca o corpo da classe. */
export const T = (x, y, s, cls = 'a1', a = '', px = 0) =>
  `<text class="${cls}" x="${x}" y="${y}"${a ? ` text-anchor="${a}"` : ''}${px ? ` style="font-size:${px}px"` : ''}>${s}</text>`
export const G = (inner, x = 0, y = 0, k = 1, cls = '') => `<g${cls ? ` class="${cls}"` : ''} transform="translate(${x} ${y}) scale(${k})">${inner}</g>`
export const chk = (x, y, k = 1) => `M${x} ${y}l${7 * k} ${7 * k}l${13 * k} ${-15 * k}`
export const arte = (inner, cls = '') => `<svg class="arte${cls ? ' ' + cls : ''}" viewBox="0 0 1920 1080" style="left:0;top:0;width:1920px;height:1080px" aria-hidden="true">${inner}</svg>`

/** Marcador com anel: o "pulso" do site, parado. */
export const pulso = (x, y, r = 7) => C(x, y, r, 'fa') + C(x, y, r * 2.1, 'l3 fino')
/** Linha com item conferido: círculo, visto e rótulo. */
export const conferido = (x, y, w, h, txt, cls = 'a1') =>
  R(x, y, w, h, 14) + C(x + h / 2, y + h / 2, 15, 'f2') + P(chk(x + h / 2 - 9, y + h / 2, 0.8), 'l3') + T(x + h / 2 + 30, y + h / 2 + 8, txt, cls)

/** Linha do tempo com marcos (rótulos) e losangos de manutenção planejada. */
export function linhaDoTempo(x, y, w, marcos, losangos, { rotulo = 'a2' } = {}) {
  const passo = w / (marcos.length - 1 || 1)
  let s = P(`M${x} ${y}H${x + w}`)
  marcos.forEach((m, i) => { s += P(`M${x + i * passo} ${y - 14}v28`) + T(x + i * passo, y + 54, m, rotulo, i === 0 ? '' : i === marcos.length - 1 ? 'end' : 'middle') })
  losangos.forEach((f) => { const lx = x + f * w; s += P(`M${lx} ${y - 16}l16 16l-16 16l-16-16z`, 'fa') })
  return s
}

/** Balança (suporte jurídico), no traço das pequenas artes do site. Caixa local: 160x100. */
export const BALANCA = P('M80 12v74M54 88h52') + P('M36 28h88', 'l3') + P('M36 28L20 62a16 9 0 0 0 32 0zM124 28l-16 34a16 9 0 0 0 32 0z', 'l2')
