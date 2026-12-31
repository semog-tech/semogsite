// Vidro do menu, usado pelo site e pelas apresentações, sem dependências.
//
// Lente: as bordas da barra curvam o que passa atrás e separam as cores, como vidro grosso. Só o
// Chromium aplica filtro SVG em `backdrop-filter`; nos outros navegadores, no celular e com
// transparência reduzida fica o vidro fosco do CSS.
// Tom: sobre seção clara o vidro clareia e o texto escurece (`data-topo-claro` no <html>).
// Brilho: a luz do contorno (`--luz`) corre com a rolagem, em todos os navegadores.
(() => {
  const barra = document.querySelector('[data-vidro]')
  if (!barra) return

  const parado = matchMedia('(prefers-reduced-motion: reduce)')
  const topo = barra.closest('header')
  // Luz do fundo num ponto: a primeira cor opaca, ou a média do degradê, que aparece atrás da
  // barra. Foto e vídeo contam como escuros, porque as do site são de anoitecer.
  function luz(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      if (topo.contains(el) || el.closest('.nav-mobile')) continue
      if (/^(IMG|VIDEO|CANVAS)$/.test(el.tagName)) return 0
      for (const pseudo of [null, '::before']) {
        const css = getComputedStyle(el, pseudo)
        if (pseudo && css.content === 'none') continue
        if (/text/.test(css.backgroundClip)) continue
        const fundo = css.backgroundImage === 'none' ? css.backgroundColor : css.backgroundImage
        const cores = [...fundo.matchAll(/rgba?\(([^)]+)\)/g)]
          .map((m) => m[1].split(/[ ,/]+/).map(Number))
          .filter((c) => c.length < 4 || c[3] > 0.6)
        if (cores.length) {
          return cores.reduce((t, c) => t + 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], 0) / cores.length
        }
      }
    }
    return 0
  }
  let lido = 0
  function tom() {
    lido = performance.now()
    const r = barra.getBoundingClientRect()
    const claros = [0.15, 0.5, 0.85].filter((k) => luz(r.left + r.width * k, r.top + r.height / 2) > 140)
    document.documentElement.toggleAttribute('data-topo-claro', claros.length > 1)
  }
  let espera
  let pedido = false
  const quadro = () => {
    pedido = false
    // Ler o fundo custa mais que girar a luz: no máximo oito vezes por segundo, e uma no fim.
    clearTimeout(espera)
    if (performance.now() - lido > 120) tom()
    else espera = setTimeout(tom, 130)
    if (!parado.matches) {
      barra.style.setProperty('--luz', `${(-50 + scrollY * 0.12).toFixed(1)}deg`)
    }
  }
  const pedir = () => {
    if (pedido) return
    pedido = true
    requestAnimationFrame(quadro)
  }
  addEventListener('scroll', pedir, { passive: true })
  addEventListener('resize', pedir)
  pedir()

  if (!/Chrome\//.test(navigator.userAgent) || !('ResizeObserver' in window)) return
  const serve = matchMedia('(min-width: 861px) and (prefers-reduced-transparency: no-preference)')
  const BORDA = 12
  const FORCA = -120
  const SVG = 'http://www.w3.org/2000/svg'
  const cria = (nome, atributos, pai) => {
    const el = document.createElementNS(SVG, nome)
    for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v)
    pai.append(el)
    return el
  }
  const svg = cria('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, document.body)
  const filtro = cria('filter', { id: 'vidro', 'color-interpolation-filters': 'sRGB', x: 0, y: 0, width: '100%', height: '100%' }, svg)
  const mapa = cria('feImage', { x: 0, y: 0, result: 'mapa', preserveAspectRatio: 'none' }, filtro)
  // Cada cor dobra um pouco diferente: é o que dá o fio colorido na borda.
  const canais = [
    ['r', FORCA, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
    ['g', FORCA + 12, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
    ['b', FORCA + 24, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'],
  ]
  for (const [cor, scale, values] of canais) {
    cria('feDisplacementMap', { in: 'SourceGraphic', in2: 'mapa', scale, xChannelSelector: 'R', yChannelSelector: 'B', result: `d${cor}` }, filtro)
    cria('feColorMatrix', { in: `d${cor}`, type: 'matrix', values, result: cor }, filtro)
  }
  cria('feBlend', { in: 'r', in2: 'g', mode: 'screen', result: 'rg' }, filtro)
  cria('feBlend', { in: 'rg', in2: 'b', mode: 'screen' }, filtro)

  // Vermelho desloca na horizontal, azul na vertical, cinza médio não desloca: o miolo fica reto.
  function desenha() {
    const l = barra.offsetWidth
    const a = barra.offsetHeight
    if (!serve.matches || !l || !a) {
      barra.style.removeProperty('backdrop-filter')
      return
    }
    const raio = Math.min(parseFloat(getComputedStyle(barra).borderTopLeftRadius) || 0, a / 2)
    const desenho = `<svg xmlns="${SVG}" width="${l}" height="${a}" viewBox="0 0 ${l} ${a}"><defs><linearGradient id="r" x1="1" x2="0"><stop stop-color="#000"/><stop offset="1" stop-color="red"/></linearGradient><linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient></defs><rect width="${l}" height="${a}"/><rect width="${l}" height="${a}" rx="${raio}" fill="url(#r)"/><rect width="${l}" height="${a}" rx="${raio}" fill="url(#b)" style="mix-blend-mode:screen"/><rect x="${BORDA}" y="${BORDA}" width="${l - 2 * BORDA}" height="${a - 2 * BORDA}" rx="${raio}" fill="#808080" style="filter:blur(8px)"/></svg>`
    mapa.setAttribute('width', l)
    mapa.setAttribute('height', a)
    mapa.setAttribute('href', `data:image/svg+xml,${encodeURIComponent(desenho)}`)
    barra.style.setProperty('backdrop-filter', 'url(#vidro) blur(2.5px) saturate(170%)')
  }
  new ResizeObserver(desenha).observe(barra)
  serve.addEventListener('change', desenha)
})()
