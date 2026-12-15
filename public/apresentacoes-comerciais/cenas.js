// Desenhos vetoriais do site: as duas cenas centrais, as capas e as pequenas artes.
// Tudo é SVG desenhado aqui, sem imagem externa. Cada elemento com data-de/data-ate
// existe entre duas etapas; a câmera é o viewBox, que viaja de uma região a outra.
// São ilustrações e simulações: nada aqui é tela real nem dado de cliente.
(() => {
  const S = window.Semog
  if (!S) return
  const movel = matchMedia('(max-width: 860px)')
  const st = (cls, o = {}) => ` class="${cls}${o.c ? ' ' + o.c : ''}"` + (o.de != null ? ` data-de="${o.de}"` : '') + (o.ate != null ? ` data-ate="${o.ate}"` : '') + (o.d ? ` style="--d:${o.d}ms"` : '')
  const L = (d, o = {}, cls = 'l') => `<path${st(cls + ' traco', o)} pathLength="1" d="${d}"/>`
  const P = (d, o = {}, cls = 'l') => `<path${st(cls, o)} d="${d}"/>`
  const T = (x, y, s, o = {}, cls = 't') => `<text${st(cls, o)} x="${x}" y="${y}"${o.a ? ` text-anchor="${o.a}"` : ''}>${s}</text>`
  const R = (x, y, w, h, r = 0, o = {}, cls = 'f') => `<rect${st(cls, o)} x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`
  const C = (x, y, r, o = {}, cls = 'f') => `<circle${st(cls, o)} cx="${x}" cy="${y}" r="${r}"/>`
  const G = (inner, o = {}, cls = '') => `<g${st(cls, o)}>${inner}</g>`
  const chk = (x, y, k = 1) => `M${x} ${y}l${7 * k} ${7 * k}l${13 * k} ${-15 * k}`
  const caixa = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`
  const N = (v) => Math.round(v * 10) / 10
  const papel = (x, y, w, h, c = 16) => `M${x} ${y}h${w - c}l${c} ${c}v${h - c}h${-w}zM${x + w - c} ${y}v${c}h${c}`

  // Perspectiva cavaleira: todo volume recua na mesma direção e a luz vem da esquerda,
  // então a face lateral (à direita) é sempre a mais escura e o topo, a mais clara.
  const FX = 0.92, FY = -0.36
  const fuga = (prof) => [N(prof * FX), N(prof * FY)]
  function bloco(x, y, w, h, prof, o = {}, cls = 'l') {
    const [dx, dy] = fuga(prof)
    return G(`<path class="chapa" d="M${x} ${y + h}V${y}l${dx} ${dy}h${w}v${h}l${-dx} ${-dy}z"/><path class="som" d="M${x + w} ${y}l${dx} ${dy}v${h}l${-dx} ${-dy}z"/><path class="som2" d="M${x} ${y}l${dx} ${dy}h${w}l${-dx} ${-dy}z"/>`, o) +
      L(`M${x} ${y}h${w}v${h}h${-w}zM${x} ${y}l${dx} ${dy}h${w}v${h}l${-dx} ${-dy}M${x + w} ${y}l${dx} ${dy}`, o, cls)
  }

  // Árvore: tronco com dois galhos e copa de contorno orgânico.
  function arvore(x, base, o = {}, k = 1) {
    const h = 50 * k, r = 30 * k, cy = base - h - r * 0.8, d0 = o.d || 0
    const f = [1, 0.9, 1.04, 0.93, 1, 0.88, 1.03]
    const pt = f.map((q, i) => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2; return [N(x + Math.cos(a) * r * q * 1.04), N(cy + Math.sin(a) * r * q * 0.94)] })
    let copa = `M${pt[0][0]} ${pt[0][1]}`
    for (let i = 1; i <= 7; i++) { const [px, py] = pt[i % 7], [qx, qy] = pt[i - 1]; const rr = N(Math.hypot(px - qx, py - qy) * 0.62); copa += `A${rr} ${rr} 0 0 1 ${px} ${py}` }
    return L(`M${x} ${base}V${N(cy + r * 0.25)}M${x} ${N(base - h * 0.62)}l${N(-r * 0.4)} ${N(-r * 0.46)}M${x} ${N(base - h * 0.86)}l${N(r * 0.34)} ${N(-r * 0.4)}`, o, 'l2') +
      `<path${st('f2', { ...o, d: d0 + 250 })} d="${copa}z"/>` +
      L(`M${N(x - r * 0.42)} ${N(cy + r * 0.12)}a${N(r * 0.5)} ${N(r * 0.5)} 0 0 1 ${N(r * 0.5)} ${N(-r * 0.46)}M${N(x + r * 0.05)} ${N(cy + r * 0.5)}a${N(r * 0.45)} ${N(r * 0.45)} 0 0 0 ${N(r * 0.48)} ${N(-r * 0.4)}`, { ...o, d: d0 + 500 }, 'lf')
  }
  // Figura de escala (41 unidades de altura para um pavimento de 72) e busto.
  const pessoa = (x, base, o = {}, k = 1, dir = 1) => `<g${st('gente', o)} transform="translate(${x} ${base}) scale(${N(k * dir)} ${k})"><path d="M-3.2-32.6Q.4-34.4 4-32.6L5-19 3.6-18.6 6.6-.4 3.4 0 .6-15-2.6 0-5.8-.4-3.6-18.6-4.4-19Z"/><circle cx=".6" cy="-37.4" r="3.5"/><path d="M4.2-31 6.6-21.6" fill="none"/></g>`
  const busto = (x, y, r, o = {}, cls = 'gente') => `<g${st(cls, o)}><path d="M${N(x - 2.1 * r)} ${N(y + 3.5 * r)}v${N(-0.4 * r)}a${N(2.1 * r)} ${N(1.9 * r)} 0 0 1 ${N(4.2 * r)} 0v${N(0.4 * r)}z"/><circle cx="${x}" cy="${y}" r="${r}"/></g>`
  const poste = (x, base, o = {}, k = 1) => L(`M${x} ${base}v${N(-58 * k)}q0 ${N(-10 * k)} ${N(10 * k)} ${N(-10 * k)}h${N(8 * k)}`, o, 'l2') + `<path${st('fa', o)} d="M${N(x + 14 * k)} ${N(base - 68 * k)}h${N(9 * k)}l${N(-2 * k)} ${N(5 * k)}h${N(-5 * k)}z"/>`
  // Plateia vista do fundo da sala: encosto da cadeira e, à frente dele, quem está sentado.
  const cadeira = (x, y, u) => `M${N(x - 0.8 * u)} ${N(y + 1.05 * u)}v${N(-0.8 * u)}a${N(0.2 * u)} ${N(0.2 * u)} 0 0 1 ${N(0.2 * u)} ${N(-0.2 * u)}h${N(1.2 * u)}a${N(0.2 * u)} ${N(0.2 * u)} 0 0 1 ${N(0.2 * u)} ${N(0.2 * u)}v${N(0.8 * u)}z`
  const sentado = (x, y, u, o = {}) => `<g${st('', o)}><path class="ombro" d="M${N(x - u)} ${N(y + 0.9 * u)}v${N(-0.5 * u)}a${N(u)} ${N(0.75 * u)} 0 0 1 ${N(2 * u)} 0v${N(0.5 * u)}z"/><circle class="fa" cx="${x}" cy="${N(y - 0.82 * u)}" r="${N(0.44 * u)}"/></g>`
  // Fileiras em perspectiva: as do fundo são um pouco menores e mais juntas.
  const fileira = (r, u0, du) => [u0 + r * du, 0.84 + r * 0.03]

  // Prédio em elevação com volume: lajes, caixilhos, varandas com guarda-corpo de vidro,
  // térreo com marquise e portas, platibanda e caixa d'água. As janelas continuam sendo
  // os retângulos .jan, que as cenas acendem.
  const caixaTopo = ({ x, base, w, andares, ah = 72, terreo = 90, prof = 40, caixa = 0.5 }) => {
    const [dx, dy] = fuga(prof), topo = base - terreo - andares * ah, bw = N(w * 0.3), bh = N(ah * 0.55)
    return [N(x + w * caixa - bw / 2 + dx * 0.3), N(topo + dy * 0.3 - bh), bw, bh]
  }
  const janelaDe = ({ x, base, w, andares, cols, ah = 72, terreo = 90, m = 28, g = 18, jh = 38 }, a, c) => {
    const topo = base - terreo - andares * ah, jw = (w - 2 * m - (cols - 1) * g) / cols, wy = topo + a * ah + (ah - jh) / 2
    return [N(x + m + c * (jw + g)), N(wy), N(jw), N(c === 0 || c === cols - 1 ? topo + (a + 1) * ah - wy - 2 * (ah / 72) : jh)]
  }
  const estrela = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + N(cx + Math.cos(a) * q) + ' ' + N(cy + Math.sin(a) * q) } return d + 'z' }
  const cavalete = (x, y, k = 1) => `M${x} ${y}l${N(5 * k)} ${N(-16 * k)}M${N(x + 30 * k)} ${y}l${N(-5 * k)} ${N(-16 * k)}M${N(x - 2 * k)} ${N(y - 15 * k)}h${N(34 * k)}v${N(6 * k)}h${N(-34 * k)}zM${N(x + 6 * k)} ${N(y - 9 * k)}l${N(5 * k)} ${N(-6 * k)}M${N(x + 15 * k)} ${N(y - 9 * k)}l${N(5 * k)} ${N(-6 * k)}M${N(x + 24 * k)} ${N(y - 9 * k)}l${N(5 * k)} ${N(-6 * k)}`
  function predio(p) {
    const { x, base, w, andares, cols, ah = 72, terreo = 90, m = 28, g = 18, jh = 38, o = {}, jc = () => '', prof = 40, antena = true, corte = false } = p
    const d0 = o.d || 0, od = (d) => ({ ...o, d: d0 + d })
    const topo = base - terreo - andares * ah, xr = x + w, [dx, dy] = fuga(prof), k = ah / 72
    const jw = (w - 2 * m - (cols - 1) * g) / cols
    const temVar = p.varanda || ((c) => c === 0 || c === cols - 1)
    let jan = '', cx = '', guardas = '', sacada = '', lat = '', lajes = ''
    for (let a = 0; a < andares; a++) {
      const y0 = topo + a * ah, wy = y0 + (ah - jh) / 2, laje = y0 + ah
      if (a) lajes += `M${x} ${N(y0)}H${xr}` + (prof ? `l${dx} ${dy}` : '')
      for (let c = 0; c < cols; c++) {
        const wx = x + m + c * (jw + g), v = temVar(c), h = v ? laje - wy - 2 * k : jh
        jan += `<rect class="jan${jc(a * cols + c)}" x="${N(wx)}" y="${N(wy)}" width="${N(jw)}" height="${N(h)}" rx="1.5"/>`
        cx += `M${N(wx + jw / 2)} ${N(wy)}v${N(h)}`
        if (v) {
          guardas += `<path class="guarda" d="M${N(wx - 6 * k)} ${N(laje - ah * 0.33)}h${N(jw + 12 * k)}v${N(ah * 0.33)}h${N(-jw - 12 * k)}z"/>`
          sacada += `M${N(wx - 8 * k)} ${N(laje)}h${N(jw + 16 * k)}`
        } else cx += `M${N(wx - 3 * k)} ${N(wy + jh + 3 * k)}h${N(jw + 6 * k)}`
      }
      if (prof) lat += `M${N(xr + dx * 0.3)} ${N(wy + dy * 0.3)}l${N(dx * 0.4)} ${N(dy * 0.4)}v${N(jh)}l${N(-dx * 0.4)} ${N(-dy * 0.4)}z`
    }
    // térreo: vitrines do saguão, marquise e porta dupla
    const cm = x + w / 2, pw = Math.min(52 * k, w * 0.2), ph = terreo * 0.62, mq = pw * 0.95
    const vy = base - ph + 2 * k, vh = ph - 13 * k, vw = cm - mq - 8 * k - (x + m)
    let vit = ''
    if (vw > 10) for (const vx of [x + m, cm + mq + 8 * k]) vit += `<rect class="vid" x="${N(vx)}" y="${N(vy)}" width="${N(vw)}" height="${N(vh)}" rx="1"/><path class="lf" d="M${N(vx + vw / 2)} ${N(vy)}v${N(vh)}"/>`
    vit += `<rect class="vid" x="${N(cm - pw / 2)}" y="${N(base - ph)}" width="${N(pw)}" height="${N(ph)}"/><rect class="f" x="${N(cm - mq)}" y="${N(base - ph - 10 * k)}" width="${N(2 * mq)}" height="${N(6 * k)}" rx="1"/>`
    const [bx, by, bw, bh] = caixaTopo(p)
    const ax = N(bx + bw * 0.5)
    return (
      G(`<path class="chapa" d="M${x} ${base}V${topo}${corte ? '' : `l${dx} ${dy}`}H${xr + dx}V${base + dy}L${xr} ${base}z"/><path class="som" d="M${xr} ${topo}${corte ? `h${dx}` : `l${dx} ${dy}`}V${base + dy}L${xr} ${base}z"/><path class="som2" d="${corte ? '' : `M${x} ${topo}l${dx} ${dy}H${xr + dx}l${-dx} ${-dy}z`}M${x} ${base - terreo}H${xr}V${base}H${x}z"/>`, od(150)) +
      (corte
        ? L(`M${x} ${base}V${topo}M${xr} ${topo}V${base}M${xr + dx} ${topo + dy}V${base + dy}L${xr} ${base}`, o) + L(`M${x - 8} ${topo}h${N(w / 2 - 2)}l5 -8l10 16l5 -8H${xr + dx + 8}`, od(300), 'l2')
        : L(`M${x} ${base}V${topo}H${xr}V${base}`, o) + (prof ? L(`M${x} ${topo}l${dx} ${dy}H${xr + dx}V${base + dy}L${xr} ${base}M${xr} ${topo}l${dx} ${dy}`, od(150)) : '')) +
      L(`M${x} ${base - terreo}H${xr}` + (prof ? `l${dx} ${dy}` : ''), od(300), 'l2') +
      L((corte ? '' : `M${x} ${N(topo + 8 * k)}H${xr}` + (prof ? `l${dx} ${dy}` : '')) + lajes, od(400), 'lf') +
      G(jan + (lat ? `<path class="vid" d="${lat}"/>` : ''), od(500)) +
      L(cx, od(650), 'lf') + G(guardas, od(750)) + L(sacada, od(750), 'l2') +
      G(vit, od(700)) +
      L(`M${N(cm - pw / 2)} ${base}v${N(-ph)}h${N(pw)}v${N(ph)}M${cm} ${base}v${N(-ph)}M${N(cm - mq + 3 * k)} ${N(base - ph - 4 * k)}V${base}M${N(cm + mq - 3 * k)} ${N(base - ph - 4 * k)}V${base}`, od(700), 'l2') +
      (corte ? '' : bloco(bx, by, bw, bh, prof * 0.4, od(600), 'l2')) +
      (antena && !corte ? L(`M${ax} ${by}v${N(-34 * k)}M${N(ax - 6 * k)} ${N(by - 24 * k)}h${N(12 * k)}M${N(ax - 4 * k)} ${N(by - 16 * k)}h${N(8 * k)}`, od(800), 'l2') : '')
    )
  }
  // Janelas acesas por sorteio com semente fixa, para o desenho ser sempre o mesmo.
  function acenderJanelas(svg, semente, fAcesa = 0.3, fPisca = 0.2) {
    let s = semente
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    svg.querySelectorAll('.jan').forEach((j) => {
      const r = rnd()
      if (r < fAcesa) j.classList.add('acesa')
      else if (r < fAcesa + fPisca) { j.classList.add('pisca'); j.style.setProperty('--ad', (-rnd() * 7).toFixed(2) + 's') }
    })
  }

  function camera(svg, vb, ja) {
    const de = svg._vb
    cancelAnimationFrame(svg._raf)
    if (ja || !de || S.reduz()) { svg._vb = vb; svg.setAttribute('viewBox', vb.join(' ')); return }
    const t0 = performance.now(), ini = de.slice()
    const f = (t) => {
      const k = Math.min(1, (t - t0) / 1200)
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
      const v = ini.map((a, i) => a + (vb[i] - a) * e)
      svg._vb = v
      svg.setAttribute('viewBox', v.map((n) => n.toFixed(1)).join(' '))
      if (k < 1) svg._raf = requestAnimationFrame(f)
    }
    svg._raf = requestAnimationFrame(f)
  }
  // O desenho tem duas composições: a larga e a de celular. No celular não basta
  // aproximar a câmera: os elementos são redistribuídos para caber em 390 px com
  // rótulo de 12 px ou mais, e cada etapa mostra só o que é dela.
  function montar(sec, fazer) {
    const svg = sec.querySelector('[data-palco]')
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
    let def, els, atual = null
    function construir() {
      def = fazer(movel.matches)
      svg.innerHTML = def.svg
      svg.classList.toggle('mob', !!def.mob)
      svg.classList.toggle('descuido', sec.classList.contains('contraste'))
      els = [...svg.querySelectorAll('[data-de]')].map((el) => [el, +el.dataset.de, el.dataset.ate != null ? +el.dataset.ate : 99])
      if (def.pronto) def.pronto(svg)
      svg._vb = null
    }
    function passo(p) {
      els.forEach(([el, a, b]) => el.classList.toggle('on', p >= a && p <= b))
      camera(svg, (movel.matches ? def.camM : def.cam)[Math.max(p, 0)], atual === null)
      if (def.passo) def.passo(svg, p)
      atual = p
    }
    construir()
    sec.addEventListener('passo', (e) => passo(e.detail.passo))
    sec.addEventListener('contraste', () => svg.classList.toggle('descuido', sec.classList.contains('contraste')))
    movel.addEventListener('change', () => { const p = atual === null ? -1 : atual; atual = null; construir(); passo(p) })
    passo(-1)
  }

  // =====================================================================
  // Cena 1 · Síndicos: uma demanda, do prédio ao registro
  // =====================================================================
  function cenaDemanda(m) {
    let s = ''
    const PX = 1480 // esquerda do celular do síndico
    const ROTA = [
      'M800 547C960 547 860 40 1040 40L1500 40C1580 40 1620 60 1620 140',
      'L1620 780C1620 820 1650 830 1650 930',
      'L1650 1380C1650 1450 1620 1450 1540 1450L1060 1450C960 1450 990 1136 890 1136L745 1136',
    ]
    s += `<path class="rota-fundo" data-de="1" d="${ROTA.join('')}"/><path class="rota" pathLength="100" d="${ROTA.join('')}"/>`

    // O prédio, com a torre de circulação de onde a demanda sai
    let pr = ''
    pr += L('M-90 960H930', { de: 0 }, 'l2') + L('M-60 973H250M330 973H900', { de: 0, d: 300 }, 'lf')
    pr += arvore(m ? 186 : 152, 960, { de: 0, d: 500 }, 0.8) + arvore(m ? 724 : 835, 960, { de: 0, d: 650 }, m ? 0.7 : 0.9)
    pr += predio({ x: 280, base: 960, w: 300, andares: 10, cols: 4, o: { de: 0 }, caixa: 0.3, antena: !m })
    pr += bloco(580, 110, 60, 850, 40, { de: 0, d: 300 }) + bloco(597, 82, 34, 24, 14, { de: 0, d: 600 }, 'l2') + (m ? '' : L('M614 82V50M607 60h14M610 68h8', { de: 0, d: 800 }, 'l2'))
    let patamares = 'M610 138V525'
    for (let a = 1; a <= 10; a++) patamares += `M596 ${150 + a * 72}h28`
    pr += R(596, 138, 28, 780, 2, { de: 0, d: 600 }, 'vid') + L(patamares, { de: 0, d: 800 }, 'lf')
    pr += G(R(597, 525, 26, 44, 2, {}, 'f2') + P('M610 525v44', {}, 'lf'), { de: 0, d: 900 })
    pr += pessoa(m ? 248 : 716, 960, { de: 0, d: 1000 }, 1, m ? 1 : -1)
    const pings = [['Assembleia', 0, 259], ['Dúvida de morador', 0, 475], ['Folha de pagamento', 0, 835], ['Seguro a renovar', 1, 331], ['Manutenção', 1, 547], ['Boleto em atraso', 1, 763]]
    pings.forEach(([txt, lado, y], i) => {
      const w = txt.length * (m ? 16.5 : 15) + 40
      const pulso = (x) => C(x, y, 7, {}, 'fa') + `<circle class="pulso" style="--ad:${-i * 0.4}s" cx="${x}" cy="${y}" r="12"/>`
      let g
      // No celular as demandas aparecem sobre a fachada, alternando os lados.
      if (m) g = lado === 0 ? R(150, y - 28, w, 56, 12) + T(170, y + 9, txt) + pulso(150 + w + 22) : R(720 - w, y - 28, w, 56, 12) + T(700, y + 9, txt, { a: 'end' }) + pulso(720 - w - 22)
      else g = lado === 0
        ? pulso(280) + P(`M244 ${y}H270`, {}, 'l2') + R(236 - w, y - 28, w, 56, 12) + T(216, y + 9, txt, { a: 'end' })
        : pulso(677) + P(`M688 ${y}H704`, {}, 'l2') + R(710, y - 28, w, 56, 12) + T(730, y + 9, txt)
      pr += G(g, { de: 0, ate: 0, d: 1100 + i * 220, c: 'sobe' })
    })
    // No celular o prédio sai depois da etapa 2: os enquadramentos seguintes são dos outros lugares.
    if (m) pr = pr.replace(/data-de="0"(?! data-ate)/g, 'data-de="0" data-ate="1" data-cont')
    s += pr
    s += G(`<circle class="pulso" cx="610" cy="547" r="16"/>`, { de: 1, ate: 3 })
    s += L(chk(600, 546, 0.9), { de: 4, d: 2600 }, 'l3')

    // A bancada da equipe
    const ini2 = s.length
    // Pasta de trabalho da equipe, com três propostas em folha
    s += G(`<path class="f" d="M1004 82V62a14 14 0 0 1 14-14h170a14 14 0 0 1 12 7l16 27z"/>` + R(980, 80, 800, 680, 28) + T(1010, 134, 'Equipe Semog') + T(1010, 166, 'Auxílio administrativo', {}, 't2') + P('M1010 184H1750', {}, 'lf') +
      (m ? '' : busto(1382, 112, 11) + busto(1420, 112, 11)), { de: 2 })
    const prazo = [150, 110, 180], valor = [170, 190, 120]
    const regua = (x, y) => { let d = `M${x} ${y}h190`; for (let q = 0; q <= 5; q++) d += `M${x + q * 38} ${y}v5`; return P(d, {}, 'lf') }
    for (let i = 0; i < 3; i++) {
      const x = 1010 + i * 250
      let g = `<rect class="som2" x="${x + 7}" y="207" width="230" height="440" rx="3"/><path class="f2" d="${papel(x, 200, 230, 440, 26)}"/>` + T(x + 20, 248, 'Proposta ' + 'ABC'[i]) + P(`M${x + 20} 268H${x + 210}`, {}, 'lf') + T(x + 20, 308, 'Escopo', {}, 't2')
      if (!m) g += P(`M${x + 170} 216v-24a7 7 0 0 1 14 0v32a11 11 0 0 1-22 0v-26`, {}, 'l2')
      for (let k = 0; k < 3; k++) g += L(chk(x + 22, 338 + k * 36, 0.9), { d: 1100 + i * 180 + k * 120 }, 'l3') + R(x + 58, 334 + k * 36, 130 - k * 22, 10, 5, {}, 'barra')
      g += T(x + 20, 470, 'Prazo', {}, 't2') + R(x + 20, 486, prazo[i], 16, 8, { d: 1700 + i * 150 }, 'fa cresce') + regua(x + 20, 510)
      g += T(x + 20, 548, 'Valor', {}, 't2') + R(x + 20, 564, valor[i], 16, 8, { d: 1900 + i * 150 }, 'fa cresce') + regua(x + 20, 588)
      s += G(g, { de: 2, d: 500 + i * 180, c: 'vem' })
    }
    s += T(1010, 716, 'Mesmo escopo, lado a lado. Barras ilustrativas.', { de: 2, d: 2300 }, 't2')

    // A bancada aparece na etapa dela e volta na visão geral (só na composição larga);
    // nas etapas do meio ela ficaria cortada na borda do enquadramento.
    const banc = s.slice(ini2).replace(/data-de="2"/g, 'data-de="2" data-ate="2"')
    s = s.slice(0, ini2) + banc + (m ? '' : banc.replace(/data-de="2" data-ate="2"/g, 'data-de="5"'))

    // O celular do síndico
    const ini3 = s.length
    // corpo com espessura, botões laterais, câmera e barra de início
    s += G(R(PX + 9, 856, 340, 620, 46, {}, 'som') + R(PX - 5, 990, 6, 50, 2, {}, 'f2') + R(PX - 5, 1056, 6, 84, 2, {}, 'f2') + R(PX, 860, 340, 620, 46) + R(PX + 16, 876, 308, 588, 32, {}, 'f2') +
      R(PX + 135, 886, 70, 15, 7.5, {}, 'barra') + R(PX + 120, 1444, 100, 6, 3, {}, 'barra'), { de: 3 })
    for (let i = 0; i < 3; i++) {
      const y = 990 + i * 110
      s += G(R(PX + 36, y, 268, 92, 14) + T(PX + 58, y + 58, 'ABC'[i], {}, 'tb') + R(PX + 104, y + 28, prazo[i] * 0.78, 12, 6, {}, 'fa') + R(PX + 104, y + 54, valor[i] * 0.78, 12, 6, {}, 'barra') + C(PX + 276, y + 46, 11, {}, 'f2'), { de: 3, d: 300 + i * 130, c: 'sobe' })
    }
    s += L(caixa(PX + 31, 1095, 278, 102, 18), { de: 3, d: 1500 }, 'sel') + C(PX + 276, 1146, 5.5, { de: 3, d: 1700 }, 'fa')
    s += G(R(PX + 36, 1340, 268, 64, 12) + T(PX + 170, 1381, 'Aprovar', { a: 'middle' }), { de: 3, d: 700 })
    s += G(R(PX + 36, 1340, 268, 64, 12, {}, 'fa') + T(PX + 170, 1381, 'Aprovado', { a: 'middle' }, 'tinv'), { de: 3, d: 2500 })
    if (m) s = s.slice(0, ini3) + s.slice(ini3).replace(/data-de="3"/g, 'data-de="3" data-ate="3"')
    if (!m) s += busto(1128, 884, 17, { de: 3, ate: 3, d: 200 })
    if (!m) s += T(1440, 925, 'O síndico decide', { de: 3, ate: 3, a: 'end' }, 'tb') + T(1440, 985, 'Se a convenção exigir:', { de: 3, ate: 3, d: 600, a: 'end' }, 't2')
    if (!m) s += G(R(1100, 1010, 160, 52, 12) + T(1180, 1045, 'Conselho', { a: 'middle' }, 't2') + R(1272, 1010, 168, 52, 12) + T(1356, 1045, 'Assembleia', { a: 'middle' }, 't2') + P('M1442 1036H1478', {}, 'l2 tr-pont'), { de: 3, ate: 3, d: 900, c: 'sobe' })

    // A execução
    ;['Contratação apoiada', 'Moradores avisados', 'Despesa lançada'].forEach((txt, i) => {
      const y = 1150 + i * 90
      s += G(R(1060, y, 390, 70, 14) + C(1096, y + 35, 15, {}, 'f2') + L(chk(1087, y + 35, 0.8), { d: 800 + i * 600 }, 'l3') + T(1126, y + 44, txt), { de: 4, ate: m ? 4 : null, d: 200 + i * 600, c: 'sobe' })
    })
    if (!m) s += L('M1255 1150C1255 1040 1100 1030 900 1030L560 1030C470 1030 430 1010 430 964', { de: 4, d: 1400 }, 'l3')
    if (!m) s += G(`<circle class="pulso" cx="430" cy="930" r="16"/>`, { de: 4, d: 2500 })

    // O registro
    // Pasta da prestação de contas: folhas empilhadas, a da frente com os lançamentos
    let reg = R(m ? 148 : 160, m ? 1086 : 1080, 760, 450, 24, {}, 'f2') + R(m ? 144 : 150, m ? 1088 : 1085, 760, 450, 24, {}, 'f2') + R(140, 1090, 760, 450, 24) + T(176, 1146, 'Prestação de contas do mês')
    ;[1170, 1384, 1452].forEach((y, i) => { reg += R(164, y, 712, 56, 10, {}, 'f2') + R(184, y + 22, 200 + i * 40, 12, 6, {}, 'barra') + R(740, y + 22, 110 - i * 14, 12, 6, {}, 'barra') })
    reg += R(164, 1238, 712, 134, 12, {}, 'f2')
    s += G(reg, { de: 4 })
    s += L(caixa(164, 1238, 712, 134, 12), { de: 4, d: 2400 }, 'sel') + T(184, 1286, 'Manutenção do elevador', { de: 4, d: 2400 })
    s += G(`<path class="f" d="${papel(812, 1254, 24, 30, 8)}"/><path class="f" d="${papel(832, 1250, 24, 30, 8)}"/>` + P('M838 1266h12M838 1272h8', {}, 'lf'), { de: 5, d: 200, c: 'sobe' })
    ;[['3 cotações', 184, 200], ['Aprovação', 400, 190], ['Nota fiscal', 606, 200]].forEach(([txt, x, w], i) => {
      s += G(R(x, 1312, w, 46, 10) + T(x + w / 2, 1343, txt, { a: 'middle' }, 't2'), { de: 5, d: 300 + i * 380, c: 'sobe' })
    })

    // Rótulos da visão geral
    if (!m) s += T(430, 52, 'O prédio pede', { de: 5, d: 900, a: 'middle' }, 'tg') + T(990, 836, 'A Semog prepara', { de: 5, d: 1100 }, 'tg') + T(1650, 1556, 'O síndico decide', { de: 5, d: 1300, a: 'middle' }, 'tg') + T(520, 1606, 'Fica registrado', { de: 5, d: 1500, a: 'middle' }, 'tg')

    // A demanda que viaja pela rota
    s += `<g class="viajante" data-de="1" data-ate="4"><rect x="${m ? -172 : -150}" y="-32" width="${m ? 344 : 300}" height="64" rx="14"/><text y="8" data-de="1" data-ate="2">Cotação do elevador</text><text y="8" data-de="3" data-ate="3">Comparativo pronto</text><text y="8" data-de="4" data-ate="4">Aprovado</text></g>`

    let fr = [0, 0, 0]
    return {
      svg: s,
      cam: [[-150, 40, 1160, 960], [230, 0, 1120, 800], [940, 10, 880, 780], [1020, 790, 840, 720], [100, 900, 1380, 680], [-130, 0, 1980, 1630]],
      camM: [[120, 74, 640, 916], [400, 290, 640, 520], [960, 60, 840, 720], [1460, 840, 380, 660], [1040, 1110, 430, 330], [130, 1080, 780, 470]],
      pronto(svg) {
        acenderJanelas(svg, 7, 0.34, 0.22)
        const m = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        const comp = (n) => { m.setAttribute('d', ROTA.slice(0, n).join('')); return m.getTotalLength() }
        const total = comp(3)
        fr = [comp(1) / total, comp(2) / total, 1]
        svg.querySelector('.viajante').style.offsetPath = `path("${ROTA.join('')}")`
      },
      passo(svg, p) {
        const pos = [0, 0, fr[0], fr[1], fr[2], fr[2]][Math.max(p, 0)] * 100
        svg.querySelector('.viajante').style.offsetDistance = pos + '%'
        svg.querySelector('.rota').style.strokeDashoffset = 100 - pos
      },
    }
  }

  // Traços da planta baixa, usados pela composição larga e pela de celular.
  function plantaTracos(a0) {
    let s = ''
    const arvP = (cx, cy, r, d) => { let raios = ''; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.4; raios += `M${N(cx + Math.cos(a) * r * 0.25)} ${N(cy + Math.sin(a) * r * 0.25)}L${N(cx + Math.cos(a) * r * 0.8)} ${N(cy + Math.sin(a) * r * 0.8)}` } return C(cx, cy, r, a0(d), 'f2') + L(raios, a0(d + 200), 'lf') }
    // terreno: muro em linha dupla com o portão, cotas com traço a 45 graus, norte e escala
    s += L('M870 740H900V110H120V740H800', a0(0), 'l2') + L('M870 732H892V118H128V732H800', a0(200), 'lf') + L('M800 740V706M870 740V706M800 706a34 34 0 0 1 34 34M870 706a34 34 0 0 0-34 34', a0(2100), 'lf')
    s += L('M120 80H900M114 86l12-12M174 86l12-12M594 86l12-12M894 86l12-12', a0(300), 'l2') + L('M90 110V740M84 116l12-12M84 476l12-12M84 546l12-12M84 746l12-12', a0(300), 'l2')
    s += C(150, 140, 18, a0(2500), 'lf') + L('M150 153V127M143 137l7-10l7 10', a0(2600), 'l2')
    s += G('<path class="lf" d="M720 782h160v8H720z"/><path class="fa" d="M720 782h40v8h-40zM800 782h40v8h-40z"/>', a0(2700))
    // torre: paredes com espessura, núcleo com elevadores e escada, quatro apartamentos
    s += G('<path class="som" fill-rule="evenodd" d="M180 170H600V470H180ZM190 180H590V460H190Z"/>', a0(700))
    s += L('M180 170H600V470H180Z', a0(500)) + L('M190 180H590V460H190ZM196 170v-12h90v12M494 170v-12h90v12M196 470v12h90v-12M494 470v12h90v-12', a0(700), 'lf')
    s += L('M390 180V280M390 360V460M190 320H330M450 320H590', a0(900), 'l2') + L('M350 280h80v80h-80zM390 280v80M350 320h40', a0(1100), 'l2')
    s += L('M350 280l40 40M390 280l-40 40M350 320l40 40M390 320l-40 40M390 292h40M390 304h40M390 316h40M390 328h40M390 340h40M410 280v72M405 346l5 7l5-7', a0(1300), 'lf')
    s += L('M350 320V300M330 320a20 20 0 0 1 20-20M430 320V340M450 320a20 20 0 0 1-20 20M390 262H370M390 242a20 20 0 0 0-20 20M390 378h20M390 398a20 20 0 0 0 20-20', a0(1500), 'lf')
    s += L('M300 180V262H340M480 180V262H440M300 460V378H340M480 460V378H440M320 175h50M410 175h50M320 465h50M410 465h50M185 230v50M185 360v50M595 230v50M595 360v50', a0(1600), 'lf')
    // piscina com borda, escada e espreguiçadeiras
    s += L('M660 160H880V400H660Z', a0(1300), 'l2') + L(caixa(680, 190, 180, 120, 20), a0(1500)) + L(caixa(688, 198, 164, 104, 14) + 'M706 198v-14M720 198v-14', a0(1700), 'lf')
    s += L('M708 238q12-9 24 0t24 0M764 270q12-9 24 0t24 0', a0(1800), 'lf') + L([818, 840, 862].map((x) => `M${x} 334h14v40h-14zM${x} 346h14`).join(''), a0(2000), 'lf')
    // salão com mesas
    s += L('M660 430H880V530H660Z', a0(1600)) + L('M667 437H873V523H667Z', a0(1800), 'lf')
    s += G([[812, 466, 13], [850, 500, 10]].map(([x, y, r]) => C(x, y, r, {}, 'f2') + [[r + 6, 0], [-r - 6, 0], [0, r + 6], [0, -r - 6]].map(([ax, ay]) => C(x + ax, y + ay, 3.6, {}, 'lf')).join('')).join(''), a0(2100))
    // garagem com vagas, carros e sentido de circulação
    s += L('M180 540H600V700H180Z', a0(1700)) + L('M240 540v70M300 540v70M360 540v70M420 540v70M480 540v70M540 540v70', a0(2000), 'l2')
    s += L([210, 330, 390, 510].map((x) => caixa(x - 20, 546, 40, 58, 9) + `M${x - 14} 562h28M${x - 14} 590h28`).join(''), a0(2200), 'lf') + L('M560 656H360M374 648l-14 8l14 8', a0(2400), 'lf')
    // portaria e jardim
    s += L('M700 630h90v80h-90z', a0(1900)) + L('M706 636h78v68h-78zM720 633h30M790 656a22 22 0 0 1 22 22M790 678h22', a0(2100), 'lf')
    s += arvP(850, 600, 24, 2200) + arvP(640, 620, 20, 2300) + arvP(668, 692, 13, 2400)
    return s
  }

  // Composição de celular da cena de construtoras: seis folhas de 400 x 440, uma por
  // etapa, em unidades que valem cerca de 1 px em 390 px de largura. Cada folha só
  // existe na sua etapa, então a câmera nunca mostra pedaço de outra.
  function empreendimentoMovel() {
    const H = 600
    const fol = (k, inner) => `<g transform="translate(0 ${k * H})">${inner}</g>`
    const o = (k, d, c) => ({ de: k, ate: k, d, c })
    const TM = { x: 6, base: 400, w: 108, andares: 7, cols: 3, ah: 40, terreo: 50, m: 10, g: 8, jh: 22, prof: 12, antena: false }
    const torre = (k, jc) => L('M0 400H400', o(k, 0), 'l2') + L('M0 407H130', o(k, 200), 'lf') + predio({ ...TM, o: o(k, 0), jc })
    let s = ''

    // 1 · Planta
    s += fol(0, `<g class="plano" transform="translate(24 40) scale(0.47) translate(-120 -110)">${plantaTracos((d) => o(0, d))}</g>` +
      T(62, 92, 'Torre', o(0, 2300)) + T(297, 162, 'Piscina', o(0, 2400)) + T(287, 222, 'Salão', o(0, 2500)) + T(62, 303, 'Garagem', o(0, 2600)) + T(287, 277, 'Portaria', o(0, 2700)) +
      T(24, 364, 'Planta ilustrativa do empreendimento', o(0, 2800), 't2'))

    // 2 · Orçamento
    let b = ''
    const seg = [['Pessoal', 30, 80], ['Contratos', 110, 58], ['Consumo', 168, 50], ['Conservação', 218, 44]]
    ;['Portaria e equipe', 'Elevadores e bombas', 'Limpeza e consumo', 'Lazer e áreas comuns'].forEach((nome, i) => {
      const y = 30 + i * 62, [rot, ys, h] = seg[i]
      b += G(R(8, y, 176, 46, 10) + T(18, y + 28, nome, {}, 't2'), o(1, 200 + i * 180, 'sobe'))
      b += L(`M184 ${y + 23}C200 ${y + 23} 200 ${ys + h / 2} 214 ${ys + h / 2}`, o(1, 900 + i * 180), 'l2')
      b += R(214, ys, 100, h - 3, 5, o(1, 1200 + i * 220), 'fa ergue') + T(264, ys + h / 2 + 5, rot, { ...o(1, 1500 + i * 220), a: 'middle' }, 'tinv')
    })
    b += L('M264 262V300', o(1, 2300), 'l2')
    let un = T(8, 312, '÷ unidades', {}, 't2')
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) un += R(8 + c * 24, 322 + r * 24, 18, 18, 3, {}, 'f2') + P(`M${17 + c * 24} ${322 + r * 24}v18M${8 + c * 24} ${331 + r * 24}h18`, {}, 'lf')
    b += G(un, o(1, 2400, 'sobe'))
    b += G(R(120, 300, 272, 84, 12) + T(134, 330, 'Taxa estimada por unidade') + T(134, 352, 'Com memória de cálculo', {}, 't2') + R(134, 364, 120, 8, 4, { d: 3000 }, 'fa cresce'), o(1, 2600, 'sobe'))
    b += T(8, 410, 'Estimativa técnica. O orçamento', o(1, 3100), 't2') + T(8, 428, 'é aprovado em assembleia.', o(1, 3100), 't2')
    s += fol(1, b)

    // 3 · Assembleia Geral de Instalação
    let a = T(8, 24, 'Assembleia Geral de Instalação', o(2, 0), 'tb') + R(8, 40, 150, 250, 5, o(2, 200)) + L('M13 45h140v240h-140z', o(2, 400), 'lf') + R(48, 50, 70, 24, 4, o(2, 300), 'f2') + T(83, 67, 'Mesa', { ...o(2, 300), a: 'middle' }, 't2')
    const fora = new Set([4, 13, 22])
    let vazios = ''
    for (let r = 0, k = 0; r < 6; r++) for (let c = 0; c < 5; c++, k++) {
      const [u, q] = fileira(r, 6.6, 0.45), cx = N(83 + (c - 2) * 27 * q), cy = 98 + r * 29
      vazios += cadeira(cx, cy, u)
      if (!fora.has(k)) a += sentado(cx, cy, u, o(2, 600 + k * 45))
    }
    a += G(P(vazios, {}, 'vid'), o(2, 300)) + T(8, 312, 'Presença e votos', o(2, 2100), 't2') + T(8, 330, 'registrados', o(2, 2100), 't2')
    a += T(168, 58, 'Pauta em ordem', o(2, 300))
    ;['Instalação e quórum', 'Convenção e regimento', 'Eleição do síndico', 'Previsão e primeira taxa', 'Ata redigida'].forEach((nome, i) => {
      const y = 70 + i * 45
      a += G(R(168, y, 224, 38, 9) + C(186, y + 19, 9, {}, 'f2') + L(chk(181, y + 19, 0.5), { d: 1100 + i * 380 }, 'l3') + T(202, y + 24, nome, {}, 't2'), o(2, 400 + i * 120, 'sobe'))
    })
    a += G(L('M242 312v-6h44l18 18v68h-6', { d: 2800 }, 'lf') + `<path class="chapa" d="M236 312h44l18 18v74h-62z"/>` + L('M236 312h44l18 18v74h-62zM280 312v18h18', { d: 2900 }) + L('M246 346h42M246 360h42M246 374h28', { d: 3200 }, 'l2') + L('M246 392q6-10 12 0t12 0t12-3', { d: 3500 }, 'l3'), o(2, 0)) + T(310, 366, 'Ata', o(2, 3200))
    s += fol(2, a)

    // 4 · Implantação
    let c3 = torre(3, (i) => (i % 3 === 0 ? ' acesa' : '')) + T(136, 28, 'Dependem de cada órgão', o(3, 300))
    ;['CNPJ · Receita Federal', 'Conta bancária · banco', 'Registros · cartório'].forEach((nome, i) => {
      const y = 56 + i * 36
      c3 += G(`<circle class="l2 gira" cx="148" cy="${y}" r="10"/>` + T(168, y + 5, nome, {}, 't2'), o(3, 500 + i * 220, 'sobe'))
    })
    c3 += T(136, 166, 'Nenhum é automático.', o(3, 1300), 't2') + T(136, 214, 'A Semog implanta', o(3, 1500))
    ;['Equipe contratada', 'Portaria em operação', 'Condôminos cadastrados', 'Primeira cobrança'].forEach((nome, i) => {
      const y = 242 + i * 36
      c3 += G(C(148, y, 10, {}, 'f2') + L(chk(142, y, 0.55), { d: 2000 + i * 380 }, 'l3') + T(168, y + 5, nome, {}, 't2'), o(3, 1600 + i * 180, 'sobe'))
    })
    s += fol(3, c3)

    // 5 · Papéis
    let c4 = torre(4, () => ' acesa') + R(6, 350, 108, 50, 0, o(4, 0), 'comum') + R(...caixaTopo(TM), 0, o(4, 0), 'comum') + L('M6 400V70H114V400', o(4, 300), 'l3')
    c4 += L('M92 91H131', o(4, 500), 'l2') + T(136, 96, 'Unidades', o(4, 500), 'tb') + T(136, 118, 'Proprietários e ocupantes', o(4, 700), 't2')
    c4 += L('M114 376H129V182H133', o(4, 900), 'l2') + T(136, 188, 'Áreas comuns', o(4, 900), 'tb') + T(136, 210, 'Síndico e condomínio', o(4, 1100), 't2')
    for (let i = 0; i < 3; i++) c4 += L(`M${136 + i * 30} 250h14l8 8v22h-22zM${150 + i * 30} 250v8h8`, o(4, 1400 + i * 150), 'l2') + L(`M${140 + i * 30} 264h12M${140 + i * 30} 270h9`, o(4, 1700 + i * 150), 'lf')
    c4 += T(136, 306, 'Conforme convenção, regimento', o(4, 1700), 't2') + T(136, 324, 'e manual da construtora', o(4, 1700), 't2')
    s += fol(4, c4)

    // 6 · Padrão
    let c5 = torre(5, () => ' acesa') + T(136, 34, 'Padrão conservado', o(5, 0), 'tb')
    ;['Plano de manutenção', 'Serviços cotados', 'Síndico decide', 'Moradores informados'].forEach((nome, i) => {
      const y = 52 + i * 46
      c5 += G(R(136, y, 256, 36, 10) + C(154, y + 18, 9, {}, 'f2') + L(chk(149, y + 18, 0.5), { d: 700 + i * 350 }, 'l3') + T(172, y + 23, nome, {}, 't2'), o(5, 200 + i * 350, 'sobe'))
    })
    c5 += L('M136 290H392', o(5, 600))
    ;[['Entrega', 142, 136, 'start'], ['Ano 1', 222, 222, 'middle'], ['Ano 2', 302, 302, 'middle'], ['Ano 3', 384, 392, 'end']].forEach(([rot, x, tx, anc], i) => { c5 += P(`M${x} 283v14`, o(5, 800 + i * 250)) + T(tx, 318, rot, { ...o(5, 800 + i * 250), a: anc }, 't2') })
    ;[172, 196, 252, 276, 332, 356].forEach((x, k) => { c5 += P(`M${x} 284l6 6l-6 6l-6-6z`, o(5, 1500 + k * 220, 'sobe'), 'fa') })
    c5 += T(136, 352, 'Manutenções planejadas,', o(5, 2600), 't2') + T(136, 370, 'cotadas e registradas.', o(5, 2600), 't2')
    s += fol(5, c5)

    const cam = [0, 1, 2, 3, 4, 5].map((k) => [0, k * H, 400, 440])
    return { svg: s, mob: true, cam, camM: cam }
  }

  // =====================================================================
  // Cena 2 · Construtoras: do projeto ao padrão preservado
  // =====================================================================
  function cenaEmpreendimento(m) {
    if (m) return empreendimentoMovel()
    let s = ''
    // Prancha 1: a planta
    const a0 = (d) => ({ de: 0, d })
    s += plantaTracos(a0)
    s += T(200, 218, 'Torre', a0(2300)) + T(700, 366, 'Piscina', a0(2400)) + T(680, 492, 'Salão', a0(2500)) + T(200, 668, 'Garagem', a0(2600)) + T(690, 612, 'Portaria', a0(2700))
    s += T(120, 800, 'Planta ilustrativa do empreendimento', a0(2800), 't2')

    // Prancha 2: da planta ao orçamento
    s += L('M285 740V960C285 1020 60 1000 60 1070V1620', { de: 1 }, 'l2') + L('M60 1170H84M60 1320H84M60 1470H84M60 1620H84', { de: 1, d: 700 }, 'l2')
    const fontes = ['Portaria e equipe', 'Elevadores e bombas', 'Limpeza e consumo', 'Lazer e áreas comuns']
    const seg = [['Pessoal', 1130, 190], ['Contratos', 1320, 130], ['Consumo', 1450, 110], ['Conservação', 1560, 100]]
    const icone = [
      (x, y) => busto(x + 20, y + 9, 7.5, {}, 'l2'),
      (x, y) => P(`M${x + 6} ${y + 6}h28v32h-28zM${x + 20} ${y + 6}v32`, {}, 'l2') + P(`M${x + 10} ${y + 24}l3-5l3 5M${x + 24} ${y + 20}l3 5l3-5`, {}, 'lf'),
      (x, y) => P(`M${x + 20} ${y + 4}C${x + 33} ${y + 19} ${x + 32} ${y + 37} ${x + 20} ${y + 37}C${x + 8} ${y + 37} ${x + 7} ${y + 19} ${x + 20} ${y + 4}z`, {}, 'l2') + P(`M${x + 14} ${y + 27}a7 7 0 0 0 6 5`, {}, 'lf'),
      (x, y) => arvore(x + 20, y + 40, {}, 0.36),
    ]
    fontes.forEach((nome, i) => {
      const y = 1120 + i * 150, [rot, ys, h] = seg[i]
      s += G(R(84, y, 386, 100, 16) + R(98, y + 26, 48, 48, 12, {}, 'f2') + icone[i](102, y + 30) + T(160, y + 60, nome), { de: 1, d: 600 + i * 200, c: 'sobe' })
      s += L(`M470 ${y + 50}C505 ${y + 50} 505 ${ys + h / 2} 540 ${ys + h / 2}`, { de: 1, d: 1300 + i * 200 }, 'l2')
      s += R(540, ys, 190, h - 5, 8, { de: 1, d: 1600 + i * 250 }, 'fa ergue') + T(635, ys + h / 2 + 8, rot, { de: 1, d: 1900 + i * 250, a: 'middle' }, 'tinv')
    })
    s += G('<path class="fa" style="opacity:.5" d="M730 1130l18-7v525l-18 7z"/><path class="fa" style="opacity:.28" d="M540 1130l18-7h190l-18 7z"/>', { de: 1, d: 2500 }) + L('M762 1130h14v526h-14M776 1393H800', { de: 1, d: 2700 }, 'l2')
    let un = T(830, 1160, 'Dividido por unidade', {}, 't2')
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) un += R(830 + c * 56, 1184 + r * 52, 40, 40, 5, {}, 'f2') + P(`M${850 + c * 56} ${1184 + r * 52}v40M${830 + c * 56} ${1204 + r * 52}h40`, {}, 'lf')
    s += G(un + P('M940 1290V1318', {}, 'l2'), { de: 1, d: 2900, c: 'sobe' })
    s += G(R(807, 1327, 290, 170, 20, {}, 'som2') + R(800, 1320, 290, 170, 20) + T(824, 1378, 'Taxa estimada') + T(824, 1414, 'por unidade', {}, 't2') + R(824, 1440, 160, 14, 7, { d: 3500 }, 'fa cresce'), { de: 1, d: 3100, c: 'sobe' })
    s += T(800, 1540, 'Com memória de cálculo', { de: 1, d: 3500 }, 't2')
    s += T(110, 1764, 'Estimativa técnica. O orçamento é aprovado em assembleia.', { de: 1, d: 3700 }, 't2')

    // Prancha 3: a assembleia de instalação
    s += L('M1040 1490V1840C1040 1900 1104 1900 1104 1960V2482H1092', { de: 2 }, 'l2')
    s += T(110, 2096, 'Assembleia Geral de Instalação', { de: 2 }, 'tb')
    s += R(110, 2130, 440, 570, 8, { de: 2, d: 200 }) + L('M118 2138h424v554h-424z', { de: 2, d: 500 }, 'lf')
    s += [290, 330, 370].map((x, i) => busto(x, 2150, 6.6, { de: 2, d: 500 + i * 80 })).join('') + R(250, 2172, 160, 40, 6, { de: 2, d: 400 }, 'f2') + T(330, 2200, 'Mesa', { de: 2, d: 400, a: 'middle' }, 't2')
    const ausentes = new Set([5, 17, 23, 30, 38])
    let vazios = ''
    for (let r = 0, k = 0; r < 7; r++) for (let c = 0; c < 6; c++, k++) {
      const [u, q] = fileira(r, 12.5, 0.75), cx = N(330 + [-180, -116, -52, 52, 116, 180][c] * q), cy = 2262 + r * 60
      vazios += cadeira(cx, cy, u)
      if (!ausentes.has(k)) s += sentado(cx, cy, u, { de: 2, d: 800 + k * 45 })
    }
    s += G(P(vazios, {}, 'vid'), { de: 2, d: 400 }) + T(110, 2750, 'Presença e votos registrados', { de: 2, d: 2900 }, 't2')
    s += T(620, 2166, 'Pauta em ordem', { de: 2, d: 300 })
    ;['Instalação e quórum', 'Convenção e regimento', 'Eleição do síndico', 'Previsão e primeira taxa', 'Ata redigida'].forEach((nome, i) => {
      const y = 2190 + i * 86
      s += G(R(620, y, 472, 68, 14) + C(654, y + 34, 15, {}, 'f2') + L(chk(645, y + 34, 0.8), { d: 1300 + i * 380 }, 'l3') + T(684, y + 43, nome), { de: 2, d: 500 + i * 120, c: 'sobe' })
    })
    s += G(L('M774 2640v-12h110l40 40v160h-14', { d: 3000 }, 'lf') + `<path class="chapa" d="M760 2640h110l40 40v160h-150z"/>` + L('M760 2640h110l40 40v160h-150zM870 2640v40h40', { d: 3100 }) + L('M785 2710h100M785 2740h100M785 2770h70', { d: 3400 }, 'l2') + L('M785 2812q14-22 28 0t28 0t28-6', { d: 3700 }, 'l3') + L('M932 2794l7 6l-34 42l-7-6zM898 2836l-5 12l12-6', { d: 3900 }, 'l2'), { de: 2 }) + T(934, 2760, 'Ata', { de: 2, d: 3400 })

    // As pranchas anteriores saem de cena uma etapa depois de servirem: no celular a
    // câmera é mais alta que a prancha e mostraria o desenho vizinho.
    s = s.replace(/data-de="([012])"/g, (m, n) => `${m} data-ate="${+n + 1}"`)

    // Prancha 4: o condomínio em pé
    s += L('M835 2840V3000', { de: 3, ate: 3 }, 'l2') + L('M800 3000h50l20 20v70h-70z', { de: 3, ate: 3, d: 300 })
    const TL = { x: 390, base: 3740, w: 320, andares: 8, cols: 4, ah: 62, terreo: 84, jh: 32, antena: false, caixa: 0.42 }
    s += L('M40 3740H1110', { de: 3 }, 'l2') + L('M60 3752H360M470 3752H1080', { de: 3, d: 300 }, 'lf') + predio({ ...TL, o: { de: 3 } })
    s += arvore(345, 3740, { de: 3, d: 700 }, 0.8) + pessoa(250, 3740, { de: 3, d: 900 }, 0.86) + pessoa(766, 3740, { de: 3, d: 1000 }, 0.86, -1)
    // piscina elevada, com a água no plano de cima
    s += bloco(790, 3726, 170, 14, 30, { de: 3, d: 800 }, 'l2') + L('M822 3720q8-5 16 0t16 0M880 3720q8-5 16 0t16 0', { de: 3, d: 1100 }, 'lf')
    // Etapa 3: órgãos externos e implantação
    const e3 = (d) => ({ de: 3, ate: 3, d })
    s += L('M800 3050H110V3186', e3(700), 'l2') + L('M110 3250V3330M110 3390V3470', e3(1300), 'l2') + L('M870 3050H1040V3176', e3(700), 'l2')
    ;[['CNPJ', 'Receita Federal'], ['Conta bancária', 'Banco'], ['Registros', 'Cartório']].forEach(([a, b], i) => {
      const y = 3220 + i * 140
      s += G(`<circle class="l2 gira" cx="110" cy="${y}" r="26"/>` + P([`${papel(101, y - 12, 18, 24, 6)}M105 ${y}h10M105 ${y + 6}h7`, `M97 ${y - 4}L110 ${y - 13}L123 ${y - 4}zM100 ${y - 1}v10M110 ${y - 1}v10M120 ${y - 1}v10M96 ${y + 12}h28`, `M102 ${y - 3}a8 8 0 1 0 16 0a8 8 0 1 0-16 0M105 ${y + 4}l-3 10l8-5l8 5l-3-10`][i], {}, 'lf') + T(154, y - 2, a) + T(154, y + 30, b, {}, 't2'), { de: 3, ate: 3, d: 900 + i * 250, c: 'sobe' })
    })
    s += T(70, 3640, 'Prazos de cada órgão.', e3(1900), 't2') + T(70, 3674, 'Nenhum é automático.', e3(2000), 't2')
    ;['Equipe contratada', 'Portaria em operação', 'Condôminos cadastrados', 'Primeira cobrança'].forEach((nome, i) => {
      const y = 3214 + i * 96
      s += G(C(774, y, 15, {}, 'f2') + L(chk(765, y, 0.8), { d: 1800 + i * 450 }, 'l3') + T(802, y + 8, nome, {}, 't2'), { de: 3, ate: 3, d: 1200 + i * 200, c: 'sobe' })
    })
    // Etapa 4: o que cabe a cada um
    const e4 = (d) => ({ de: 4, ate: 4, d })
    s += R(390, 3656, 320, 84, 0, { de: 4 }, 'comum') + R(...caixaTopo(TL), 0, { de: 4 }, 'comum') + R(790, 3726, 170, 14, 0, { de: 4 }, 'comum') + L('M390 3740V3160H710V3740', { de: 4, d: 300 }, 'l3')
    s += L('M300 3352H424', e4(500), 'l2') + T(290, 3340, 'Unidades', { ...e4(500), a: 'end' }, 'tb') + T(290, 3378, 'Proprietários', { ...e4(700), a: 'end' }, 't2') + T(290, 3410, 'e ocupantes', { ...e4(700), a: 'end' }, 't2')
    s += L('M600 3134H740V3206', e4(900), 'l2') + L('M714 3700H900V3312', e4(1100), 'l2') + T(760, 3252, 'Áreas comuns', e4(900), 'tb') + T(760, 3290, 'Síndico e condomínio', e4(1100), 't2')
    for (let i = 0; i < 3; i++) s += L(`M${70 + i * 70} 3030h36l16 16v54h-52zM${106 + i * 70} 3030v16h16`, e4(1400 + i * 150), 'l2') + L(`M${80 + i * 70} 3062h30M${80 + i * 70} 3074h30M${80 + i * 70} 3086h20`, e4(1700 + i * 150), 'lf')
    s += T(70, 3146, 'Conforme convenção,', e4(1700), 't2') + T(70, 3178, 'regimento e manual', e4(1700), 't2') + T(70, 3210, 'da construtora', e4(1700), 't2')
    // Etapa 5: o cuidado continuado
    s += T(40, 3090, 'Padrão entregue, conservado', { de: 5 }, 'tb')
    ;[['Plano de manutenção', 40, 3250, 334], ['Serviços cotados', 40, 3350, 334], ['Síndico decide', 762, 3250, 348], ['Moradores informados', 762, 3350, 348]].forEach(([nome, x, y, w], i) => {
      s += G(R(x, y, w, 66, 14) + C(x + 34, y + 33, 14, {}, 'f2') + L(chk(x + 26, y + 33, 0.7), { d: 900 + i * 400 }, 'l3') + T(x + 60, y + 42, nome, {}, 't2'), { de: 5, d: 300 + i * 400, c: 'sobe' })
    })
    s += L('M40 3810H1110', { de: 5, d: 600 })
    ;['Entrega', 'Ano 1', 'Ano 2', 'Ano 3'].forEach((rot, i) => { const x = 110 + i * 290; s += P(`M${x} 3796v28`, { de: 5, d: 800 + i * 300 }) + T(x, 3864, rot, { de: 5, d: 800 + i * 300, a: 'middle' }, 't2') })
    ;[200, 300, 490, 590, 780, 880].forEach((x, k) => { s += P(`M${x} 3794l16 16l-16 16l-16-16z`, { de: 5, d: 1500 + k * 260, c: 'sobe' }, 'fa') })
    s += T(40, 3912, 'Manutenções planejadas, cotadas e registradas, ano após ano.', { de: 5, d: 3000 }, 't2')

    return {
      svg: s,
      cam: [[10, 30, 1000, 860], [40, 1010, 1100, 800], [60, 2030, 1090, 860], [0, 2975, 1160, 950], [0, 2975, 1160, 950], [0, 2985, 1160, 950]],
      camM: [[70, 50, 860, 790], [60, 1060, 1070, 740], [90, 2040, 1040, 840], [0, 2985, 1160, 790], [0, 2985, 1160, 790], [0, 3030, 1160, 900]],
      passo(svg, p) { svg.querySelectorAll('.jan').forEach((j, i) => j.classList.toggle('acesa', p >= 5 || (p === 4) || (p === 3 && i % 3 === 0))) },
    }
  }


  // =====================================================================
  // Cena 3 · Construtoras: do cuidado à reputação
  // Quatro folhas de 400 x 440, em unidades que valem cerca de 1 px no celular; a
  // composição larga usa as mesmas folhas com margem. Cada desenho tem dois estados:
  // com a rotina de cuidado (padrão) e sem ela (.so-descuido, ligado pelo botão de
  // comparação). É ilustração do raciocínio, sem número nem resultado medido.
  // =====================================================================
  function cenaValor() {
    const H = 600
    const fol = (k, inner) => `<g transform="translate(0 ${k * H})">${inner}</g>`
    const o = (a, b, d, c) => ({ de: a, ate: b, d, c })
    const cui = (x) => `<g class="so-cuidado">${x}</g>`, des = (x) => `<g class="so-descuido">${x}</g>`
    const apagar = (pr, lista, oo) => G(lista.map(([a, c]) => { const [x, y, w, h] = janelaDe(pr, a, c); return `<rect class="apagada" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5"/>` }).join(''), oo)
    const losango = (x, y, r) => `M${x} ${y - r}l${r} ${r}l${-r} ${r}l${-r} ${-r}z`
    const selo = (x, y, w, txt, oo, ok) => G(R(x, y, w, 30, 9) + C(x + 15, y + 15, 8, {}, 'f2') + (ok ? L(chk(x + 10.5, y + 15, 0.45), { d: 500 }, 'l3') : P(`M${x + 11.5} ${y + 11.5}l7 7M${x + 18.5} ${y + 11.5}l-7 7`, {}, 'l2')) + T(x + 30, y + 20, txt, {}, 't2'), oo)
    let s = ''

    // Folha A · o mesmo prédio da etapa Padrão, agora ao longo dos anos (etapas 1 e 2)
    const TV = { x: 6, base: 400, w: 108, andares: 7, cols: 3, ah: 40, terreo: 50, m: 10, g: 8, jh: 22, prof: 12, antena: false }
    let a = L('M0 400H400', o(0, 1, 0), 'l2') + L('M0 407H130M150 407H280', o(0, 1, 200), 'lf') + predio({ ...TV, o: o(0, 1, 0), jc: () => ' acesa' })
    a += cui(arvore(172, 400, o(0, 1, 500), 0.8) + poste(228, 400, o(0, 1, 600), 0.9) + pessoa(204, 400, o(0, 1, 800), 0.8) + pessoa(262, 400, o(0, 1, 900), 0.8, -1))
    a += des(L('M172 400V352M172 372l-12 -14M172 362l10 -12', o(0, 1, 500), 'l2') + L('M228 400v-52.2q0 -9 9 -9h7.2', o(0, 1, 600), 'l2'))
    a += bloco(282, 390, 90, 10, 20, o(0, 1, 700), 'l2') + cui(L('M302 386q6 -4 12 0t12 0M336 386q6 -4 12 0t12 0', o(0, 1, 1000), 'lf')) + des(L(cavalete(308, 400, 0.9), o(0, 1, 1000), 'l2'))
    // etapa 1: o plano de manutenção do ano
    const linhas = [['Elevadores', [1, 4, 7, 10]], ['Fachada e pintura', [5]], ['Bombas e reservatórios', [2, 8]], ['Jardim e lazer', [0, 3, 6, 9]]]
    let pl = G(R(136, 12, 258, 228, 12) + T(150, 38, 'Plano de manutenção do ano') + P('M150 48H380', {}, 'lf'), o(0, 0, 200))
    linhas.forEach(([nome, meses], i) => {
      const y = 72 + i * 44
      let reg = `M150 ${y + 16}H380`
      for (let q = 0; q <= 12; q++) reg += `M${N(150 + q * 19.17)} ${y + 13}v6`
      pl += G(T(150, y, nome, {}, 't2') + P(reg, {}, 'lf'), o(0, 0, 400 + i * 150))
      meses.forEach((mes, j) => {
        const x = N(150 + (mes + 0.5) * 19.17)
        pl += cui(`<path${st('fa sobe', o(0, 0, 900 + i * 260 + j * 110))} d="${losango(x, y + 16, 6)}"/>`) + des(`<path${st('vazio', o(0, 0, 900 + i * 260 + j * 110))} d="${losango(x, y + 16, 5.5)}"/>`)
      })
    })
    pl += cui(T(136, 264, 'Planejado com o síndico,', o(0, 0, 2200), 't2') + T(136, 282, 'cotado e acompanhado.', o(0, 0, 2200), 't2')) + des(T(136, 264, 'Sem plano, a manutenção', o(0, 0, 1200), 't2') + T(136, 282, 'só chega como urgência.', o(0, 0, 1200), 't2'))
    pl += cui(G([[66, 56], [116, 196], [60, 384], [172, 348]].map(([x, y], i) => C(x, y, 3.2, {}, 'fa') + `<circle class="pulso" style="--ad:${-i * 0.6}s" cx="${x}" cy="${y}" r="6"/>`).join(''), o(0, 0, 1600)))
    // etapa 2: os anos passam
    const anos = [['Entrega', 'Padrão novo', 'Padrão novo'], ['Ano 1', 'Revisões em dia', 'Sem plano de cuidado'], ['Ano 3', 'Fachada lavada', 'Fachada manchada'], ['Ano 5', 'Pintura renovada', 'Lazer interditado'], ['Ano 10', 'O padrão da entrega', 'Padrão perdido']]
    let tp = L('M152 36V258', o(1, 1, 200), 'l2')
    anos.forEach(([ano, bom, ruim], i) => {
      const y = 44 + i * 52
      tp += T(172, y + 5, ano, o(1, 1, 300 + i * 420))
      tp += cui(`<path${st('fa sobe', o(1, 1, 300 + i * 420))} d="${losango(152, y, 7)}"/>` + T(172, y + 24, bom, o(1, 1, 450 + i * 420), 't2'))
      tp += des(`<path${st('vazio', o(1, 1, 300 + i * 420))} d="${losango(152, y, 6.5)}"/>` + T(172, y + 24, ruim, o(1, 1, 450 + i * 420), 't2'))
    })
    tp += cui(L('M26 56v10M21 61h10M124 128v8M120 132h8M92 44v8M88 48h8', o(1, 1, 1800), 'l3'))
    tp += des(apagar(TV, [[0, 1], [1, 0], [2, 2], [3, 1], [4, 0], [5, 1], [5, 2], [6, 0]], o(1, 1, 900)) + L('M84 138l8 -8M84 146l13 -13M88 150l9 -9M20 226l8 -8M20 234l13 -13M24 238l9 -9M88 300l8 -8M88 308l12 -12', o(1, 1, 1300), 'lf') + L('M50 96l5 9l-4 7l6 10', o(1, 1, 1500), 'l2'))
    s += fol(0, a + pl + tp)

    // Folha B · morar bem: o térreo ampliado, com gente usando o que é de todos (etapa 3)
    const PB = { x: 10, base: 300, w: 196, andares: 2, cols: 2, ah: 88, terreo: 100, m: 24, g: 28, jh: 50, prof: 20, corte: true }
    const e2 = (d, c) => o(2, 2, d, c)
    let b = L('M0 300H400', e2(0), 'l2') + L('M0 310H110M250 310H400', e2(200), 'lf') + predio({ ...PB, o: e2(0), jc: () => ' acesa' })
    b += cui(poste(234, 300, e2(600), 1.2) + arvore(366, 300, e2(500), 1.05) + pessoa(264, 300, e2(900), 1.5) + pessoa(292, 300, e2(1000), 1.42, -1) + pessoa(278, 300, e2(1100), 0.92))
    b += des(L('M234 300v-69.6q0 -12 12 -12h9.6', e2(600), 'l2') + L('M366 300V236M366 262l-16 -18M366 248l13 -15', e2(500), 'l2') + pessoa(272, 300, e2(900), 1.5) + apagar(PB, [[0, 1], [1, 0]], e2(700)) + L('M150 60l9 -9M150 69l14 -14M154 73l10 -10M28 150l9 -9M28 159l14 -14', e2(1100), 'lf'))
    b += bloco(300, 290, 84, 10, 22, e2(700), 'l2') + cui(L('M318 285q6 -4 12 0t12 0M350 285q6 -4 12 0t12 0', e2(1000), 'lf')) + des(L(cavalete(322, 300), e2(1000), 'l2'))
    b += cui(T(10, 344, 'Patrimônio bem tratado', e2(1200), 'tb')) + des(T(10, 344, 'Patrimônio desgastado', e2(1200), 'tb'))
    ;[[10, 358, 128, 'Lazer em uso', 'Lazer interditado', 166], [146, 358, 170, 'Manutenção em dia', 'Manutenção atrasada', 180], [10, 396, 158, 'Contas em ordem', 'Contas em dúvida', 160], [176, 396, 166, 'Imóvel conservado', 'Imóvel desgastado', 170]].forEach(([x, y, w, bom, ruim, w2], i) => {
      const xr = i === 1 ? 184 : i === 3 ? 178 : x
      b += cui(selo(x, y, w, bom, e2(1400 + i * 220, 'sobe'), true)) + des(selo(xr, y, w2, ruim, e2(1400 + i * 220, 'sobe'), false))
    })
    s += fol(1, b)

    // Folha C · de quem mora para fora: indicação, avaliação e nova compra (etapa 4)
    const e3 = (d, c) => o(3, 3, d, c)
    let c = busto(44, 96, 13, e3(0)) + busto(96, 96, 13, e3(120)) + busto(70, 148, 16, e3(240))
    c += cui(T(70, 238, 'Moradores', { ...e3(400), a: 'middle' }) + T(70, 256, 'satisfeitos', { ...e3(400), a: 'middle' }, 't2')) + des(T(70, 238, 'Moradores', { ...e3(400), a: 'middle' }) + T(70, 256, 'insatisfeitos', { ...e3(400), a: 'middle' }, 't2'))
    const efeitos = [['Indica a amigos', 'e à família', 'Reclama de', 'quem construiu'], ['Avalia em público', 'o lugar onde mora', 'Critica em público', 'o lugar onde mora'], ['Compra de novo', 'da mesma marca', 'Procura', 'outra marca']]
    efeitos.forEach(([t1, t2, r1, r2], i) => {
      const cy = 62 + i * 88
      c += L(`M116 150C142 150 142 ${cy} 166 ${cy}`, e3(600 + i * 350), 'l3')
      const ic = [
        busto(199, cy - 9, 4.6, {}, 'l2') + busto(213, cy - 7, 5.2, {}, 'l2'),
        P(`M190 ${cy - 15}h32a4 4 0 0 1 4 4v17a4 4 0 0 1 -4 4h-17l-8 7v-7h-7a4 4 0 0 1 -4 -4v-17a4 4 0 0 1 4 -4z`, {}, 'l2') + `<path class="fa" d="${estrela(206, cy - 2.5, 7.5)}"/>`,
        P(`M190 ${cy + 15}v-28h18v28M194 ${cy - 7}h4M200 ${cy - 7}h4M194 ${cy}h4M200 ${cy}h4`, {}, 'l2') + P(`M214 ${cy + 3}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M219 ${cy + 8}v9M219 ${cy + 14}h4`, {}, 'l3'),
      ][i]
      c += G(R(170, cy - 36, 224, 72, 12) + R(182, cy - 24, 48, 48, 12, {}, 'f2') + ic + cui(T(242, cy - 2, t1) + T(242, cy + 17, t2, {}, 't2')) + des(T(242, cy - 2, r1) + T(242, cy + 17, r2, {}, 't2')), e3(800 + i * 350, 'sobe'))
    })
    c += cui(T(10, 340, 'Confiança construída no dia a dia', e3(2000), 'tb') + T(10, 364, 'Efeitos esperados de uma boa experiência de morar.', e3(2200), 't2'))
    c += des(T(10, 340, 'A insatisfação também circula', e3(2000), 'tb') + T(10, 364, 'Em conversas, em avaliações e na próxima compra.', e3(2200), 't2'))
    s += fol(2, c)

    // Folha D · o empreendimento entregue abre o próximo lançamento (etapa 5)
    const e4 = (d, c2) => o(4, 4, d, c2)
    const TD = { x: 6, base: 400, w: 84, andares: 5, cols: 3, ah: 34, terreo: 42, m: 8, g: 6, jh: 18, prof: 10, antena: false }
    let d = L('M0 400H400', e4(0), 'l2') + L('M0 407H110M130 407H250', e4(200), 'lf') + predio({ ...TD, o: e4(0), jc: () => ' acesa' })
    d += des(apagar(TD, [[0, 1], [1, 2], [2, 0], [3, 1], [4, 0], [4, 2]], e4(700)) + L('M64 250l7 -7M64 258l11 -11M18 300l7 -7M18 308l11 -11', e4(1000), 'lf'))
    d += cui(T(6, 426, 'Entregue e bem cuidado', e4(600), 't2')) + des(T(6, 426, 'Entregue, sem rotina', e4(600), 't2'))
    // o próximo, ainda em projeto: contorno tracejado, cota e níveis, como na planta
    let proj = 'M272 400V118H380V400'
    for (let q = 1; q < 8; q++) proj += `M272 ${118 + q * 35}H380`
    d += G(`<path class="proj" d="${proj}"/>`, e4(900)) + L('M260 400V118M255 405l10 -10M255 123l10 -10', e4(1100), 'lf') + T(392, 104, 'Próximo lançamento', { ...e4(1200), a: 'end' })
    d += bloco(198, 372, 44, 28, 10, e4(1300), 'l2') + G('<path class="f2" d="M192 372h56l-6 -11h-44z"/>', e4(1400))
    d += cui(pessoa(138, 400, e4(1700), 0.8) + pessoa(158, 400, e4(1800), 0.76) + pessoa(176, 400, e4(1900), 0.8)) + des(pessoa(170, 400, e4(1700), 0.8))
    ;[['Indicações', 'Dúvidas', 60, 190, 172, 110, 96], ['Avaliações', 'Críticas', 98, 232, 232, 110, 92], ['Clientes que voltam', 'Clientes perdidos', 98, 292, 292, 164, 150]].forEach(([bom, ruim, x0, y0, y1, w, w2], i) => {
      const my = (y0 + y1) / 2 - 46, cy = my + 12
      d += cui(L(`M${x0} ${y0}C${x0 + 50} ${y0 - 62} 220 ${y1 - 62} 268 ${y1}M259 ${y1 - 9}l9 9l-12 3`, e4(1500 + i * 400), 'l3')) + des(G(`<path class="proj" d="M${x0} ${y0}C${x0 + 50} ${y0 - 62} 220 ${y1 - 62} 268 ${y1}"/>`, e4(1500 + i * 400)))
      d += cui(G(R(N(180 - w / 2), cy - 15, w, 30, 9) + T(180, cy + 5, bom, { a: 'middle' }, 't2'), e4(1900 + i * 400, 'sobe'))) + des(G(R(N(180 - w2 / 2), cy - 15, w2, 30, 9) + T(180, cy + 5, ruim, { a: 'middle' }, 't2'), e4(1900 + i * 400, 'sobe')))
    })
    s += fol(3, d)

    const folhas = [0, 0, 1, 2, 3]
    return { svg: s, mob: true, cam: folhas.map((k) => [-50, k * H - 45, 500, 530]), camM: folhas.map((k, i) => [0, k * H + [0, 0, 14, -12, 22][i], 400, 416]) }
  }

  // =====================================================================
  // Capas e pequenas artes
  // =====================================================================
  const CAPAS = {
    noite: () => {
      const o = (d) => ({ de: 0, d })
      const pr = { cols: 3, ah: 44, terreo: 50, jh: 24, prof: 28, base: 560 }
      return L('M0 560H568', o(0), 'l2') + L('M6 571H196M250 571H560', o(300), 'lf') +
        predio({ ...pr, x: 30, w: 140, andares: 8, m: 16, g: 12, o: o(300), caixa: 0.62, antena: false }) +
        predio({ ...pr, x: 420, w: 120, andares: 6, m: 14, g: 10, o: o(600), caixa: 0.4, antena: false }) +
        predio({ ...pr, x: 200, w: 190, andares: 11, cols: 4, ah: 42, terreo: 56, m: 18, g: 12, o: o(0), prof: 32, caixa: 0.34 }) +
        arvore(404, 560, o(900), 0.5) + poste(8, 560, o(1000), 0.74) + pessoa(330, 560, o(1200), 0.58) + pessoa(112, 560, o(1300), 0.58, -1) +
        G([[200, 215], [390, 341], [170, 318], [420, 428]].map(([x, y], i) => C(x, y, 5, {}, 'fa') + `<circle class="pulso" style="--ad:${-i * 0.6}s" cx="${x}" cy="${y}" r="9"/>`).join(''), o(1600))
    },
    prancha: () => {
      const o = (d) => ({ de: 0, d })
      let hach = ''
      for (let x = 52; x <= 548; x += 12) if (x < 112 || x > 438) hach += `M${x} 542l-7 9`
      let s = L('M40 540H548', o(0), 'l2') + L(hach, o(400), 'lf') + predio({ x: 170, base: 540, w: 220, andares: 9, cols: 4, ah: 46, terreo: 60, m: 20, g: 14, jh: 26, o: o(200), prof: 30, caixa: 0.36, antena: false })
      s += L('M120 540V66M114 546l12-12M114 72l12-12M114 486l12-12', o(1100), 'l2') + L('M170 578H390M164 584l12-12M384 584l12-12', o(1300), 'l2') + L('M170 548v38M390 548v38M128 540h34M128 66h34', o(1300), 'lf')
      let niveis = ''
      for (let a = 0; a <= 9; a++) niveis += `M430 ${66 + a * 46}h${a % 3 === 0 ? 26 : 14}`
      s += L(niveis + 'M430 540h26', o(1400), 'lf') + G([66, 204, 342, 480].map((y) => `<path class="fa" d="M462 ${y}l-6-9h12z"/>`).join(''), o(1700))
      s += arvore(510, 540, o(1500), 0.8) + pessoa(474, 540, o(1700), 0.62)
      return s + T(170, 6, 'Desenho ilustrativo', o(2000), 't2')
    },
  }
  const o0 = (d) => ({ d })
  const ARTES = {
    plano: ['0 0 160 100', L(caixa(16, 16, 128, 76, 8) + 'M16 38h128M52 8v16M108 8v16') + L('M40 56h14M73 56h14M106 56h14M40 76h14', o0(500), 'l2') + L(chk(74, 74, 0.9), o0(900), 'l3')],
    ata: ['0 0 160 100', L('M50 8h44l22 22v62H50zM94 8v22h22') + L('M62 46h40M62 60h40', o0(400), 'l2') + L('M62 80q8-14 16 0t16 0t10-4', o0(800), 'l3')],
    balancete: ['0 0 160 100', L('M16 22h96M16 50h96M16 78h96', {}, 'l2') + L('M124 12h20v20h-20zM124 40h20v20h-20zM124 68h20v20h-20z', o0(400)) + L(chk(128, 22, 0.5) + chk(128, 50, 0.5) + chk(128, 78, 0.5), o0(900), 'l3')],
    folha: ['0 0 160 100', L('M8 92h144', {}, 'l2') + [36, 124, 80].map((x, i) => `<path class="chapa" d="M${x - 20} 92v-8a20 17 0 0 1 40 0v8z"/>` + L(`M${x - 20} 92v-8a20 17 0 0 1 40 0v8M${x - 11} 44a11 11 0 1 0 22 0a11 11 0 1 0-22 0`, o0(i * 250), i === 2 ? 'l3' : 'l')).join('')],
    conversa: ['0 0 160 100', L('M14 12h84a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H44L28 72V58H14a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z') + L('M120 42h22a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8h-6v12l-14-12H88', o0(500), 'l3') + L('M24 28h60M24 42h40', o0(300), 'l2')],
    // Três começos difíceis: pequenas cenas, no mesmo desenho do resto do site.
    taxa: ['0 0 320 200', (() => {
      const etiqueta = (x, y, w, h) => `M${x} ${y + h / 2}l${h / 2} ${-h / 2}h${w - h / 2}v${h}h${-(w - h / 2)}z`
      return L('M10 168H310', {}, 'l2') + L('M16 176H120M190 176H300', o0(200), 'lf') +
        bloco(22, 128, 92, 8, 12, o0(100)) + L('M28 136V168M108 136V168M120 124V156', o0(200)) + P('M28 150H108', {}, 'lf') + predio({ x: 36, base: 128, w: 36, andares: 4, cols: 2, ah: 14, terreo: 12, m: 5, g: 6, jh: 7, prof: 6, antena: false, o: o0(300) }) +
        L('M96 96V84', o0(700), 'lf') + `<path class="f" d="${etiqueta(84, 96, 52, 24)}"/>` + C(93, 108, 2, {}, 'lf') + R(101, 104.5, 22, 7, 3.5, {}, 'fa') +
        L('M144 104C166 104 162 62 186 62M177 55l9 7l-9 7', o0(1100), 'l3') +
        `<path class="som2" d="${etiqueta(200, 40, 108, 56)}"/><path class="f" d="${etiqueta(194, 34, 108, 56)}"/>` + C(210, 62, 3, {}, 'lf') + T(226, 58, 'Taxa', {}, 'ta') + R(226, 68, 62, 10, 5, o0(1500), 'fa cresce') +
        pessoa(232, 168, {}, 1.7, -1) + `<path class="f" d="${papel(204, 112, 20, 26, 6)}"/>` + P('M208 124h10M208 130h7', {}, 'lf') +
        T(22, 194, 'Na venda', {}, 'ta') + T(182, 194, 'Depois da entrega', {}, 'ta')
    })(), 'mob'],
    tumulto: ['0 0 320 200', (() => {
      let g = busto(160, 14, 6.5) + R(118, 34, 84, 22, 4, {}, 'f2') + `<path class="f" d="${papel(150, 38, 20, 14, 4)}"/>`
      let cad = '', gente = '', bracos = ''
      ;[[92, [58, 100, 142, 184, 226, 268], 10.5], [150, [36, 86, 136, 186, 236, 286], 12.5]].forEach(([y, xs, u], r) => xs.forEach((x, i) => {
        const pe = (r === 0 && (i === 1 || i === 4)) || (r === 1 && (i === 2 || i === 5)), yy = pe ? y - u * 1.1 : y
        gente += sentado(x, yy, u)
        if (pe) bracos += `M${N(x + u * 0.8)} ${N(yy - u * 0.2)}l${N(u * 0.9)} ${N(-u * 1.9)}`
        else cad += cadeira(x, y, u)
      }))
      g += gente + P(cad, {}, 'vid') + L(bracos, o0(600), 'l3')
      const balao = (x, y, t, d) => G(`<path class="f" d="M${x} ${y}h22a4 4 0 0 1 4 4v14a4 4 0 0 1 -4 4h-9l-7 7v-7h-6a4 4 0 0 1 -4 -4v-14a4 4 0 0 1 4 -4z"/>` + T(x + 11, y + 17, t, { a: 'middle' }, 'ta'), o0(d), 'sobe-arte')
      g += balao(62, 26, '?', 900) + balao(236, 22, '!', 1100) + balao(4, 102, '?', 1300)
      return g + `<g transform="rotate(16 292 52)"><path class="f" d="${papel(284, 42, 16, 20, 5)}"/></g><g transform="rotate(-20 40 60)"><path class="f" d="${papel(32, 50, 16, 20, 5)}"/></g>`
    })(), 'mob'],
    parado: ['0 0 320 200', (() => {
      const PP = { x: 16, base: 168, w: 124, andares: 1, cols: 2, ah: 46, terreo: 66, m: 14, g: 18, jh: 26, prof: 14, corte: true }
      return L('M6 168H314', {}, 'l2') + L('M10 176H110M200 176H310', o0(200), 'lf') + predio({ ...PP, o: o0(0) }) +
        L('M62 134L94 166M94 134L62 166', o0(900), 'l3') +
        L('M172 168v-58q0 -10 10 -10h8', o0(500), 'l2') +
        bloco(206, 156, 96, 12, 22, o0(600), 'l2') + L(cavalete(232, 168), o0(1100), 'l3') +
        pessoa(186, 168, {}, 1.6) + bloco(148, 150, 22, 18, 8, o0(700), 'l2') + bloco(152, 135, 16, 15, 6, o0(800), 'l2') + P('M155 150h8M155 135h6', {}, 'lf')
    })(), 'mob'],
    // O que muda para a equipe da construtora: quatro vinhetas no mesmo desenho.
    eqVendas: ['0 0 240 120', (() => {
      const etiqueta = (x, y, w, h) => `M${x} ${y + h / 2}l${h / 2} ${-h / 2}h${w - h / 2}v${h}h${-(w - h / 2)}z`
      return L('M8 104H232', {}, 'l2') + bloco(16, 78, 78, 7, 10, o0(100)) + L('M21 85V104M89 85V104M99 81V100', o0(200)) +
        predio({ x: 30, base: 78, w: 34, andares: 3, cols: 2, ah: 14, terreo: 12, m: 5, g: 6, jh: 7, prof: 6, antena: false, o: o0(300) }) +
        `<path class="f" d="${etiqueta(84, 34, 62, 26)}"/>` + C(95, 47, 2, {}, 'lf') + T(104, 52, 'Taxa', {}, 'ta') +
        `<path class="f" d="${papel(164, 22, 58, 76, 14)}"/>` + P('M174 44h26M174 56h38M174 68h38M174 80h20', {}, 'lf') + L('M150 47h10', o0(700), 'l3') + C(206, 82, 9, {}, 'fa') + L(chk(201, 82, 0.5), o0(1000), 'tinv-l')
    })(), 'mob'],
    eqObra: ['0 0 240 120', (() => {
      let and = ''
      for (let i = 0; i <= 3; i++) and += `M${118 + i * 14} 104V30`
      for (let j = 0; j <= 3; j++) and += `M118 ${48 + j * 18}h42`
      return L('M8 104H232', {}, 'l2') + predio({ x: 36, base: 104, w: 66, andares: 4, cols: 3, ah: 16, terreo: 16, m: 7, g: 6, jh: 8, prof: 10, antena: false, o: o0(0) }) +
        L(and, o0(500), 'lf') + L('M118 48l14 18l14 -18l14 18M118 84l14 18M146 84l14 18', o0(800), 'lf') + pessoa(184, 104, {}, 1.25) +
        `<path class="f" d="${papel(196, 52, 26, 32, 8)}"/>` + L(chk(202, 70, 0.55), o0(1100), 'l3')
    })(), 'mob'],
    eqComprador: ['0 0 240 120', (() => {
      const PC = { x: 14, base: 104, w: 116, andares: 1, cols: 2, ah: 34, terreo: 52, m: 14, g: 16, jh: 18, prof: 12, corte: true }
      return L('M6 104H234', {}, 'l2') + predio({ ...PC, o: o0(0), jc: () => ' acesa' }) + poste(150, 104, o0(500), 0.9) + pessoa(178, 104, {}, 1.3, -1) +
        C(204, 60, 7, o0(900), 'l3') + L('M211 60h18v7M222 60v5', o0(900), 'l3') + arvore(222, 104, o0(600), 0.5)
    })(), 'mob'],
    eqLancamentos: ['0 0 240 120', (() => {
      const pr = (x, w, h) => { let d = `M${x} 104V${104 - h}H${x + w}V104`; for (let y = 104 - h + 16; y < 100; y += 16) d += `M${x} ${y}H${x + w}`; return `<path class="proj" d="${d}"/>` }
      return L('M6 104H234', {}, 'l2') + predio({ x: 14, base: 104, w: 52, andares: 4, cols: 2, ah: 16, terreo: 16, m: 7, g: 8, jh: 8, prof: 8, antena: false, o: o0(0), jc: () => ' acesa' }) +
        G(pr(98, 46, 70), o0(600), 'sobe-arte') + G(pr(166, 52, 88), o0(900), 'sobe-arte') + L('M78 60C84 40 92 34 104 34M97 28l7 6l-9 4', o0(1200), 'l3')
    })(), 'mob'],
    aparelhos: ['0 0 520 380', '<rect class="som2" x="15" y="37" width="330" height="226" rx="14"/><rect class="chapa" x="8" y="30" width="330" height="226" rx="14"/>' + L(caixa(8, 30, 330, 226, 14) + 'M8 72h330') + T(26, 60, 'Semog One', {}, 't2') +
      [0, 1, 2, 3].map((i) => R(28, 94 + i * 38, 150 - i * 18, 12, 6, {}, 'barra') + R(228, 94 + i * 38, 60, 12, 6, o0(700 + i * 200), 'fa cresce') + L(chk(304, 100 + i * 38, 0.6), o0(900 + i * 200), 'l3')).join('') +
      T(8, 292, 'Operado pela equipe Semog', {}, 't2') +
      '<rect class="som" x="393" y="57" width="124" height="250" rx="18"/><rect class="chapa" x="388" y="60" width="124" height="250" rx="18"/>' + L(caixa(388, 60, 124, 250, 18), o0(600)) + R(432, 70, 36, 8, 4, {}, 'barra') + R(428, 296, 44, 4, 2, {}, 'barra') + [0, 1, 2, 3].map((i) => R(402, 92 + i * 50, 96, 38, 8, {}, 'f2') + R(412, 106 + i * 50, 50 - i * 6, 10, 5, {}, 'barra')).join('') +
      T(450, 344, 'Aplicativo', { a: 'middle' }, 't2') + L('M338 150C362 150 364 185 388 185', o0(1300), 'l3') + `<circle class="pulso" cx="388" cy="185" r="8"/>`],
  }
  function ligar(el, svg) {
    const acender = () => svg.querySelectorAll('[data-de]').forEach((n) => n.classList.add('on'))
    if (el.classList.contains('visto')) acender()
    else el.addEventListener('visto', acender, { once: true })
  }
  document.querySelectorAll('[data-capa-predio]').forEach((el) => {
    const tipo = el.dataset.capaPredio
    el.innerHTML = `<svg viewBox="-10 -20 580 630" preserveAspectRatio="xMidYMax meet">${CAPAS[tipo]()}</svg>`
    const svg = el.firstChild
    acenderJanelas(svg, tipo === 'noite' ? 11 : 5, tipo === 'noite' ? 0.3 : 0.12, tipo === 'noite' ? 0.3 : 0.1)
    ligar(el, svg)
  })
  document.querySelectorAll('[data-arte]').forEach((el) => {
    const [vb, inner, cls] = ARTES[el.dataset.arte] || []
    if (!vb) return
    el.setAttribute('aria-hidden', 'true')
    el.innerHTML = `<svg viewBox="${vb}"${cls ? ` class="${cls}"` : ''}><g data-de="0">${inner}</g></svg>`
    ligar(el, el.firstChild)
  })
  const DEFS = { demanda: cenaDemanda, empreendimento: cenaEmpreendimento, valor: cenaValor }
  // Usado por arte.html para montar cada desenho parado e exportá-lo como SVG avulso.
  S.arte = { cenas: DEFS, capas: CAPAS, artes: ARTES, acenderJanelas }
  document.querySelectorAll('.cena[data-cena]').forEach((sec) => { const f = DEFS[sec.dataset.cena]; if (f) montar(sec, f) })
  S.medir()
})()
