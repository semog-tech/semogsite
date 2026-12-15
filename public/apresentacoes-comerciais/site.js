// Motor do site: público e link direto, cenas fixadas por etapa, linha da leitura
// contínua, frase que acende e pequenos comportamentos. Sem dependências.
// Os desenhos das cenas ficam em cenas.js, que escuta o evento "passo".
(() => {
  const html = document.documentElement
  html.classList.remove('sem-js')
  const mq = matchMedia('(prefers-reduced-motion: reduce)')
  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const S = (window.Semog = { reduz: () => mq.matches, limita, publico: null })
  const todos = (s, r = document) => [...r.querySelectorAll(s)]

  // ---------- Público e link direto ----------
  // A URL limpa define o público inicial; o hash guarda o capítulo. Links antigos
  // com hash de outro público são normalizados para sua URL canônica.
  const PDF = {
    condominios: ['/apresentacoes-comerciais/semog-condominios.pdf', 'Semog-Condominios.pdf'],
    construtoras: ['/apresentacoes-comerciais/semog-construtoras.pdf', 'Semog-Construtoras.pdf'],
  }
  function lerEndereco() {
    let id
    try { id = decodeURIComponent(location.hash.slice(1)) } catch { id = '' }
    if (PDF[id]) return { p: id, el: null }
    const el = id ? document.getElementById(id) : null
    const per = el && el.closest('main [data-percurso]')
    return per ? { p: per.dataset.percurso, el } : { p: null, el: null }
  }
  function definirPublico(p) {
    document.body.dataset.publico = p
    todos('[data-percurso]').forEach((el) => (el.hidden = el.dataset.percurso !== p))
    todos('[data-publico-btn]').forEach((b) => b.setAttribute('aria-current', b.dataset.publicoBtn === p ? 'page' : 'false'))
    todos('[data-pdf]').forEach((a) => { a.href = PDF[p][0]; a.setAttribute('download', PDF[p][1]) })
    const logo = document.querySelector('.topo-logo')
    if (logo) logo.setAttribute('href', '/para-' + p)
    S.publico = p
    document.dispatchEvent(new CustomEvent('publico', { detail: p }))
    medir()
  }
  function aplicarEndereco(inicial) {
    const { p, el } = lerEndereco()
    const inicialPublico = document.body.dataset.publico
    const alvo = p || S.publico || inicialPublico
    if (alvo !== inicialPublico) { location.replace('/para-' + alvo + location.hash); return }
    const mudou = alvo !== S.publico
    if (mudou) definirPublico(alvo)
    if (!p && inicial) return
    const nav = performance.getEntriesByType('navigation')[0]
    // Ao recarregar, o navegador devolve a posição exata; não sobrescrevemos.
    if (inicial && nav && nav.type !== 'navigate') return
    if (el) { if (mudou || inicial) el.scrollIntoView({ behavior: 'instant' }) } else if (!inicial) scrollTo({ top: 0, behavior: 'instant' })
    quadro()
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('.topo-logo')) {
      // Voltar ao início sem trocar de público. Instantâneo: com rolagem suave o
      // layout das cenas ainda mudava no caminho e a página parava fora do topo.
      e.preventDefault()
      history.replaceState(null, '', '/para-' + S.publico)
      scrollTo({ top: 0, behavior: 'instant' })
      return
    }
  })
  addEventListener('hashchange', () => aplicarEndereco(false))

  // ---------- Cenas fixadas ----------
  const cenas = todos('.cena').map((sec) => {
    const c = { sec, fixa: sec.querySelector('.cena-fixa'), n: +sec.dataset.passos, legs: todos('.legendas li', sec), pils: todos('[data-ir]', sec), passo: -9, topo: 0, alt: 0, solta: false }
    sec.style.setProperty('--passos', c.n)
    const nav = sec.querySelector('.passo-nav')
    if (nav) { c.conta = document.createElement('span'); c.conta.className = 'passo-conta'; c.conta.setAttribute('aria-live', 'polite'); nav.append(c.conta) }
    c.pils.forEach((b) => b.addEventListener('click', () => irPara(c, +b.dataset.ir)))
    const av = sec.querySelector('[data-avancar]')
    if (av) av.addEventListener('click', () => (c.passo < c.n - 1 ? irPara(c, Math.max(c.passo, -1) + 1) : scrollTo({ top: c.topo + c.alt - 40 })))
    return c
  })
  const faixa = (c) => Math.max(1, c.alt - innerHeight)
  function irPara(c, i) { scrollTo({ top: c.topo + ((i + 0.4) / c.n) * faixa(c) }) }
  function aplicarPasso(c, p) {
    c.passo = p
    const v = Math.max(p, 0)
    c.sec.dataset.passoAtivo = p
    c.legs.forEach((li, i) => li.classList.toggle('ativa', i === v))
    c.pils.forEach((b, i) => (i === v ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')))
    if (c.conta && c.pils[v]) c.conta.textContent = `${v + 1} de ${c.n} · ${c.pils[v].textContent}`
    c.sec.dispatchEvent(new CustomEvent('passo', { detail: { passo: p, solta: c.solta } }))
  }
  function avaliarCenas() {
    for (const c of cenas) {
      if (c.sec.offsetParent === null) continue
      const y = scrollY - c.topo
      let p
      if (c.solta) p = y > -innerHeight * 0.7 ? c.n - 1 : -1
      else if (y < -innerHeight * 0.55) p = -1
      else p = limita(Math.floor((Math.max(y, 0) / faixa(c)) * c.n), 0, c.n - 1)
      if (p !== c.passo) aplicarPasso(c, p)
    }
  }

  // ---------- Leitura contínua: a linha passa pelos nós dos cartões ----------
  const trilhas = todos('[data-trilha]').map((sec) => {
    const t = { sec, corpo: sec.querySelector('.trilha-corpo'), svg: sec.querySelector('.fio'), cartoes: todos('.cartao', sec), conta: sec.querySelector('.conta'), pts: [], L: 0, feito: 0 }
    t.fundo = t.svg.querySelector('.fio-fundo'); t.linha = t.svg.querySelector('.fio-feito'); t.ponta = t.svg.querySelector('.fio-ponta')
    const lados = { esq: 0, dir: 0, meio: 0 }
    t.cartoes.forEach((c) => lados[c.dataset.lado]++)
    const nomes = Object.fromEntries(todos('[data-foco]', sec).map((b) => [b.dataset.foco, b.textContent.trim().toLowerCase()]))
    function contar(foco) {
      const total = t.cartoes.length
      if (foco === 'tudo') t.conta.textContent = `${total} passos: ${lados.esq} do ${nomes.esq}, ${lados.dir} do ${nomes.dir}` + (lados.meio ? ` e ${lados.meio} em comum.` : '.')
      else t.conta.textContent = `${lados[foco]} de ${total} passos no ${nomes[foco]}` + (lados.meio ? `, mais ${lados.meio} em comum.` : '.')
    }
    todos('[data-foco]', sec).forEach((b) => b.addEventListener('click', () => {
      sec.dataset.focoAtivo = b.dataset.foco
      todos('[data-foco]', sec).forEach((o) => o.setAttribute('aria-pressed', String(o === b)))
      contar(b.dataset.foco)
    }))
    contar('tudo')
    sec.classList.add('com-fio')
    return t
  })
  function medirTrilha(t) {
    if (t.sec.offsetParent === null) return
    const base = t.corpo.getBoundingClientRect()
    t.pts = t.cartoes.map((c) => { const r = c.querySelector('.no-fio').getBoundingClientRect(); return [r.left + r.width / 2 - base.left, r.top + r.height / 2 - base.top] })
    if (!t.pts.length) return
    let d = `M${t.pts[0][0]} ${Math.max(0, t.pts[0][1] - 60)} L${t.pts[0][0]} ${t.pts[0][1]}`
    for (let i = 1; i < t.pts.length; i++) {
      const [x0, y0] = t.pts[i - 1], [x1, y1] = t.pts[i]
      const m = (y1 - y0) * 0.5
      d += Math.abs(x0 - x1) < 6 ? ` L${x1} ${y1}` : ` C${x0} ${y0 + m} ${x1} ${y1 - m} ${x1} ${y1}`
    }
    t.fundo.setAttribute('d', d); t.linha.setAttribute('d', d)
    t.L = t.linha.getTotalLength()
    t.linha.style.strokeDasharray = t.L
    t.topoCorpo = base.top + scrollY
    t.svg.classList.add('pronto')
  }
  function avaliarTrilhas() {
    for (const t of trilhas) {
      if (!t.L || t.sec.offsetParent === null) continue
      const alvoY = scrollY + innerHeight * 0.72 - t.topoCorpo
      t.cartoes.forEach((c, i) => { if (t.pts[i][1] <= alvoY) c.classList.add('alcancado') })
      let a = 0, b = t.L
      for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (t.linha.getPointAtLength(m).y < alvoY) a = m; else b = m }
      const fim = alvoY >= t.pts[t.pts.length - 1][1] ? t.L : alvoY <= 0 ? 0 : a
      t.feito = Math.max(t.feito, fim) // a linha não volta: o que foi lido fica lido
      t.linha.style.strokeDashoffset = t.L - t.feito
      const pt = t.linha.getPointAtLength(t.feito)
      t.ponta.setAttribute('cx', pt.x); t.ponta.setAttribute('cy', pt.y)
    }
  }

  // ---------- Frase que acende, progresso, capítulo atual ----------
  const frases = todos('.acende').map((el) => {
    const palavras = el.textContent.trim().split(/\s+/)
    el.setAttribute('aria-label', palavras.join(' '))
    el.innerHTML = palavras.map((w) => `<span class="pal" aria-hidden="true">${w}</span>`).join(' ')
    return { el, pals: [...el.children] }
  })
  function acender() {
    if (mq.matches) return
    const vh = innerHeight
    for (const { el, pals } of frases) {
      if (el.offsetParent === null) continue
      const r = el.getBoundingClientRect()
      if (r.bottom < -100 || r.top > vh + 100) continue
      const p = limita((vh * 0.86 - r.top) / (vh * 0.5 + r.height))
      pals.forEach((s, i) => s.style.setProperty('--o', (0.16 + 0.84 * limita(p * (pals.length + 3) - i)).toFixed(2)))
    }
  }
  const barra = document.querySelector('.progresso span')
  const atos = todos('[data-ato]')
  let atoAtual = null
  function capitulo() {
    let atual = null
    for (const a of atos) { if (a.offsetParent !== null && a.getBoundingClientRect().top <= innerHeight * 0.4) atual = a }
    const id = atual ? atual.id : S.publico
    if (id === atoAtual) return
    atoAtual = id
    todos('.atos a').forEach((l) => (l.getAttribute('href') === '#' + id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')))
    // O endereço acompanha a leitura: recarregar volta ao mesmo público e capítulo.
    if (id && location.hash !== '#' + id) history.replaceState(null, '', '#' + id)
  }

  // ---------- Quadro ----------
  let pedido = false
  function quadro() {
    pedido = false
    const max = document.documentElement.scrollHeight - innerHeight
    if (barra) barra.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0)
    acender(); avaliarCenas(); avaliarTrilhas(); capitulo()
  }
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro) } }
  function medir() {
    for (const c of cenas) {
      if (c.sec.offsetParent === null) continue
      c.sec.classList.remove('solta')
      // Tela baixa demais para a cena caber (celular deitado): ela deixa de prender.
      c.solta = c.fixa.scrollHeight > c.fixa.clientHeight + 4
      c.sec.classList.toggle('solta', c.solta)
      c.topo = c.sec.getBoundingClientRect().top + scrollY
      c.alt = c.sec.offsetHeight
      c.passo = -9
    }
    trilhas.forEach(medirTrilha)
    pedir()
  }
  S.medir = medir
  addEventListener('scroll', pedir, { passive: true })
  let tr
  addEventListener('resize', () => { clearTimeout(tr); tr = setTimeout(medir, 120) })
  addEventListener('load', () => {
    medir()
    // As fontes mudam a altura da página: o link direto para um capítulo é reaplicado.
    const nav = performance.getEntriesByType('navigation')[0]
    const { el } = lerEndereco()
    if (el && nav && nav.type === 'navigate' && Math.abs(el.getBoundingClientRect().top) > 80 && !rolouSozinho) el.scrollIntoView({ behavior: 'instant' })
  })
  let rolouSozinho = false
  addEventListener('wheel', () => (rolouSozinho = true), { passive: true, once: true })
  addEventListener('touchstart', () => (rolouSozinho = true), { passive: true, once: true })
  addEventListener('keydown', () => (rolouSozinho = true), { once: true })
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(medir)

  // ---------- Entrada ao aparecer, contadores, lista de perguntas, pausa ----------
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return
    e.target.classList.add('visto')
    e.target.dispatchEvent(new CustomEvent('visto'))
    io.unobserve(e.target)
  }), { threshold: 0.35 })
  todos('[data-ao-ver], [data-arte], [data-capa-predio]').forEach((el) => io.observe(el))
  const ioN = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return
    ioN.unobserve(e.target)
    const el = e.target, fim = +el.dataset.conta, pre = el.dataset.pre || '', pos = el.dataset.pos || ''
    if (mq.matches) return
    const t0 = performance.now()
    const passo = (t) => {
      const k = limita((t - t0) / 1300), v = Math.round(fim * (1 - Math.pow(1 - k, 3)))
      el.textContent = pre + v + pos
      if (k < 1) requestAnimationFrame(passo)
    }
    requestAnimationFrame(passo)
  }), { threshold: 0.6 })
  todos('[data-conta]').forEach((el) => ioN.observe(el))
  todos('.perguntas').forEach((ol) => {
    const saida = ol.parentElement.querySelector('.perguntas-conta')
    const atualizar = () => {
      const n = todos('input:checked', ol).length, total = todos('input', ol).length
      saida.textContent = n === 0 ? '' : n === total ? 'A proposta responde às seis. Vale comparar como cada uma comprova.' : `${n} de ${total} respondidas. As que faltam merecem uma pergunta direta.`
    }
    ol.addEventListener('change', atualizar)
  })
  // Comparação da cena de valor: o mesmo desenho com e sem a rotina de cuidado.
  todos('.contraste-nav').forEach((nav) => {
    const sec = nav.closest('.cena'), bs = todos('[data-contraste]', nav)
    bs.forEach((b) => b.addEventListener('click', () => {
      sec.classList.toggle('contraste', b.dataset.contraste === 'sem')
      bs.forEach((o) => o.setAttribute('aria-pressed', String(o === b)))
      sec.dispatchEvent(new CustomEvent('contraste'))
    }))
  })
  // Pausa única para todo movimento em laço (janelas, pulsos, indicadores girando),
  // nos dois públicos: qualquer botão de pausa comanda todos.
  const pausas = todos('[data-pausa]')
  pausas.forEach((b) => b.addEventListener('click', () => {
    const pausado = html.classList.toggle('pausado')
    pausas.forEach((o) => {
      if (o.classList.contains('pausa-cena')) { o.textContent = pausado ? 'Retomar' : 'Pausar'; o.setAttribute('aria-label', pausado ? 'Retomar movimento dos desenhos' : 'Pausar movimento dos desenhos') }
      else { o.textContent = pausado ? 'Retomar movimento' : 'Pausar movimento' }
      o.setAttribute('data-pausado', String(pausado))
      if (!o.classList.contains('pausa-cena')) o.setAttribute('aria-pressed', String(pausado))
    })
  }))

  aplicarEndereco(true)
  if (!S.publico) definirPublico(document.body.dataset.publico)
  medir()
})()
