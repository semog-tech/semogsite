// Peças compartilhadas pelos dois PDFs: ícones, rodapé, fotos e pequenos construtores de HTML.

const ICONES = {
  moeda: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.5-.9-1.5-1.4-2.8-1.4-1.7 0-2.9.8-2.9 2.1 0 3 5.9 1.2 5.9 4.2 0 1.300-1.300 2.100-3 2.100-1.400 0-2.500-.6-3-1.600M12 6v1.800M12 16.200V18"/>',
  balanco: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  pessoas: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.300c2.100.8 3.500 2.800 3.500 5.700"/>',
  predio: '<path d="M5 21V4.500A1.500 1.500 0 0 1 6.500 3h8A1.500 1.500 0 0 1 16 4.500V21M16 10h2.500A1.500 1.500 0 0 1 20 11.500V21M3 21h18M9 7.500h3M9 11.500h3M9 15.500h3"/>',
  conversa: '<path d="M20 12.500a7.500 7.500 0 0 1-11 6.600L4 20.500l1.400-4.600A7.500 7.500 0 1 1 20 12.500Z"/>',
  documento: '<path d="M14 3H7.500A1.500 1.500 0 0 0 6 4.500v15A1.500 1.500 0 0 0 7.500 21h9a1.500 1.500 0 0 0 1.500-1.500V7Z"/><path d="M14 3v4h4M9.500 12.500h5M9.500 16h5"/>',
  assembleia: '<path d="M4 6.500h16M6.500 6.500V17M17.500 6.500V17M3 20.500h18M10 10.500l1.700 1.700L14.500 9.500"/>',
  ferramenta: '<path d="M14.500 6.500a4 4 0 0 0-5.300 5.300L3.500 17.500l3 3 5.700-5.700a4 4 0 0 0 5.300-5.300l-2.700 2.700-2.500-.5-.5-2.500Z"/>',
  escudo: '<path d="M12 3 5 6v5.500c0 4.300 2.900 7.600 7 9.500 4.100-1.900 7-5.200 7-9.500V6Z"/><path d="m9.200 12 2 2 3.600-3.800"/>',
  justica: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-2.500 6a2.700 2.700 0 0 0 5 0ZM19 7l-2.500 6a2.700 2.700 0 0 0 5 0Z"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.300 12.300 2.500 2.500 4.900-5.300"/>',
  clipe: '<path d="m19 11.500-7 7a4.200 4.200 0 0 1-6-6l7.500-7.500a2.800 2.800 0 0 1 4 4L10 16.500a1.400 1.400 0 0 1-2-2l6.500-6.500"/>',
  celular: '<rect x="7" y="2.500" width="10" height="19" rx="2.200"/><path d="M11 18.500h2"/>',
  calendario: '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
  chave: '<circle cx="8" cy="15.500" r="4.500"/><path d="m11.300 12.300 8.200-8.200M16 7.500l2.500 2.500M18.500 5l2 2"/>',
  megafone: '<path d="M4 10v4a1 1 0 0 0 1 1h2.500l7.500 4V5L7.500 9H5a1 1 0 0 0-1 1ZM18 9.500a4 4 0 0 1 0 5M8 15v3.500a1.500 1.500 0 0 0 3 0V17"/>',
  alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.200"/>',
  banco: '<path d="M3 9.500 12 4l9 5.500M5 10v8M9.700 10v8M14.300 10v8M19 10v8M3 20.500h18"/>',
  cartorio: '<path d="M6 3.500h12v17l-3-1.800-3 1.800-3-1.800-3 1.800Z"/><path d="M9.500 8.500h5M9.500 12h5"/>',
  cnpj: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c.5-1.500 1.600-2.200 3-2.200s2.500.7 3 2.200M14 10h4M14 13.500h4"/>',
}

export function ico(nome, x, y, tam = 56, extra = '') {
  const d = ICONES[nome]
  if (!d) throw new Error('ícone inexistente: ' + nome)
  return `<div class="ico ${extra}" style="left:${x}px;top:${y}px;width:${tam}px;height:${tam}px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg></div>`
}

/** Seta horizontal simples (arte). `inv` aponta para a esquerda. */
export function seta(x, y, w, cor = 'currentColor', inv = false) {
  return `<div class="ico" style="left:${x}px;top:${y}px;width:${w}px;height:24px;${inv ? 'transform:scaleX(-1);' : ''}"><svg viewBox="0 0 ${w} 24" fill="none" stroke="${cor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12h${w - 3}M${w - 12} 3l10 9-10 9"/></svg></div>`
}

export function rodape(ctx, { numero = true } = {}) {
  const logo = ctx.claro ? ctx.logoAzul : ctx.logoBranco
  return `<div class="logo">${logo}</div>` +
    t('p', 'note c-3 center', 330, 980, 1180, `<a href="${ctx.urlApresentacao}">Ver apresentação online</a> · <a href="https://www.semog.com.br/proposta">Solicitar proposta</a>`) +
    (numero ? `<p class="pg">${ctx.n}</p>` : '')
}

/** Caixa de texto absoluta. `cls` recebe as classes tipográficas. */
export function t(tag, cls, x, y, w, html, extra = '') {
  return `<${tag} class="${cls}" style="left:${x}px;top:${y}px;width:${w}px;${extra}">${html}</${tag}>`
}

export function caixa(cls, x, y, w, h, extra = '', dentro = '') {
  return `<div class="${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${extra}">${dentro}</div>`
}

/** Lista com ponto (arte) e texto editável. `passo` é a distância entre itens de uma linha;
 *  item de mais de uma linha entra como [texto, linhas] e empurra os seguintes. */
export function pontos(x, y, w, itens, { passo = 64, cls = 'body', extra = '' } = {}) {
  const alt = cls.includes('small') ? 38 : cls.includes('lead') ? 50 : 42
  let yy = y
  return itens
    .map((item) => {
      const [txt, linhas] = Array.isArray(item) ? item : [item, 1]
      const html = caixa('dot ' + extra, x, yy + alt / 2 - 5, 10, 10) + t('p', cls + ' ' + extra, x + 32, yy, w - 32, txt)
      yy += passo + (linhas - 1) * alt
      return html
    })
    .join('')
}

/** Foto de `public/media/cidades`, embutida pelo gerador. */
export function foto(c, nome, x, y, w, h, cls = '') {
  return caixa('foto ' + cls, x, y, w, h, '', `<img src="${c.foto(nome)}" alt="">`)
}

/** Abertura e fecho: a cidade ao anoitecer na página inteira, escurecida onde vai o texto. */
export const fundoFoto = (c, nome) => foto(c, nome, 0, 0, 1920, 1080, 'inteira') + caixa('veu', 0, 0, 1920, 1080)

/** As quatro Unidades, cada uma com a sua cidade. */
export const unidades = (c, y, h) =>
  [['Recife', 'recife'], ['João Pessoa', 'joao-pessoa'], ['Campina Grande', 'campina-grande'], ['Belém', 'belem']]
    .map(([cidade, arq], k) => {
      const x = 112 + k * 432
      return foto(c, arq + '-hora-azul', x, y, 400, h) + caixa('veu-foto', x, y, 400, h) + t('h3', 'item', x + 32, y + h - 72, 340, cidade, 'color:#fff')
    })
    .join('')

/** Número em destaque e o que ele conta. */
export const numeros = (itens, y) =>
  itens.map(([n, rot], k) => t('p', 'num', 112 + k * 432, y, 430, n) + t('p', 'lead c-2', 112 + k * 432, y + 132, 400, rot)).join('')
