const menu = document.querySelector('.menu')
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary').focus()
  }
})
document.addEventListener('focusin', (event) => {
  if (!menu.contains(event.target)) menu.open = false
})

const hero = document.querySelector('.hero')
const period = hero.querySelector('.light-switch')
const buttons = period.querySelectorAll('button')
const captions = hero.querySelectorAll('.moments p')
const night = document.querySelector('#fachada-noturna').content.firstElementChild
const image = night.querySelector('img')
let selected = 0

function showTime(index) {
  hero.classList.toggle('at-night', index === 1)
  buttons.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(index === i))
    captions[i].setAttribute('aria-hidden', String(index !== i))
  })
}

buttons.forEach((button, index) => {
  button.addEventListener('click', () => {
    selected = index
    if (!index || (image.isConnected && image.naturalWidth)) {
      showTime(index)
    } else if (!image.isConnected) {
      hero.prepend(night)
    }
  })
})
image.addEventListener('load', () => showTime(selected))
image.addEventListener('error', () => {
  showTime(0)
  period.hidden = true
})
showTime(0)
captions[1].hidden = false
period.hidden = false

// A demonstração usa apenas exemplos locais. O texto institucional independe dela.
function prepareOne(section) {
  const nav = section.querySelector('.one-nav')
  if (!nav) return
  const tabs = [...nav.querySelectorAll('[role="tab"]')]
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')))

  function select(index) {
    tabs.forEach((tab, i) => {
      tab.tabIndex = index === i ? 0 : -1
      tab.setAttribute('aria-selected', String(index === i))
      panels[i].hidden = index !== i
    })
  }

  tabs.forEach((tab, i) => {
    const panel = panels[i]
    panel.setAttribute('role', 'tabpanel')
    panel.setAttribute('aria-labelledby', tab.id)
    tab.addEventListener('click', () => select(i))
    tab.addEventListener('keydown', (event) => {
      const target = {
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key]
      if (target === undefined) return
      event.preventDefault()
      tabs[target].focus()
      select(target)
    })
  })
  prepareAccounts(section.querySelector('#one-contas'))
  prepareMeeting(section.querySelector('#one-assembleia'))
  select(0)
  // As duas fontes exclusivas da ferramenta podem esperar a aproximação da seção.
  if ('IntersectionObserver' in window) {
    section.classList.add('defer-fonts')
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      section.classList.remove('defer-fonts')
      observer.disconnect()
    }, { rootMargin: '1100px 0px' })
    observer.observe(section)
  }
  for (const simulator of section.querySelectorAll('.simulator')) simulator.hidden = false
  nav.hidden = false
}

function prepareAccounts(panel) {
  const steps = [
    ['conciliacao', 'Conciliação', 'Conferência bancária'],
    ['montagem', 'Montagem', 'Relatórios e anexos'],
    ['aprovacao', 'Aprovação', 'Revisão dos arquivos'],
    ['publicada', 'Publicada', 'Versão original'],
    ['assinaturas', 'Assinaturas', 'Complemento opcional'],
  ]
  const entries = [
    ['Residencial Exemplo', 'Recife · PE', 'publicada'],
    ['Edifício Modelo', 'João Pessoa · PB', 'aprovacao'],
    ['Residencial Demo', 'Belém · PA', 'montagem'],
    ['Edifício Simulado', 'Campina Grande · PB', 'conciliacao'],
  ]
  const ledger = panel.querySelector('.ledger')
  const account = panel.querySelector('.account')
  const search = ledger.querySelector('input')
  const reset = panel.querySelector('[data-reset]')
  const filters = ledger.querySelector('.lenses')
  const trail = account.querySelector('.trail')
  const picker = account.querySelector('select')
  const next = account.querySelector('.step-forward')
  const stepIndex = (id) => steps.findIndex(([key]) => key === id)
  let current = 0
  let filter = ''
  const rows = []
  const filterButtons = []

  const clean = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

  function updateList() {
    const query = clean(search.value.trim())
    let count = 0
    for (const { row, text, stage } of rows) {
      row.hidden = (filter !== '' && filter !== stage) || !text.includes(query)
      if (!row.hidden) count++
    }
    for (const button of filterButtons) {
      button.setAttribute('aria-pressed', String(button.value === filter))
    }
    reset.hidden = !filter && !search.value
    ledger.querySelector('.result-count').textContent = count === 1 ? '1 condomínio' : `${count} condomínios`
    ledger.querySelector('.no-records').hidden = count > 0
  }

  function showList(clear) {
    if (clear) {
      filter = ''
      search.value = ''
    }
    ledger.hidden = false
    account.hidden = true
    updateList()
    const target = clear ? ledger.querySelector('h4') : rows[current].row
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'nearest' })
  }

  // O parecer fica disponível como complemento da versão publicada.
  function reached() {
    const last = stepIndex(entries[current][2])
    return last === stepIndex('publicada') ? steps.length - 1 : last
  }

  function showStep(key, focus = true) {
    const parent = { versao: 'publicada', parecer: 'assinaturas' }[key]
    const index = stepIndex(parent || key)
    const last = reached()
    picker.value = steps[index][0]
    for (const button of trail.querySelectorAll('button')) {
      if (button.value === picker.value) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
    }
    for (const page of account.querySelectorAll('[data-step]')) {
      page.hidden = page.dataset.step !== key
    }
    next.hidden = key === 'publicada' || (!parent && index === last)
    if (!next.hidden) {
      const target = parent ? index : index + 1
      next.value = steps[target][0]
      next.classList.toggle('return', Boolean(parent))
      next.querySelector('span').textContent = (parent ? 'Voltar para ' : 'Ver ') + steps[target][1]
    }
    if (focus) {
      const heading = account.querySelector('[data-step]:not([hidden]) h5')
      heading.focus({ preventScroll: true })
      heading.closest('.work-paper').scrollIntoView({ block: 'nearest' })
    }
  }

  function openAccount(i) {
    current = i
    const [name, , stage] = entries[i]
    const title = account.querySelector('h4')
    title.textContent = name
    ledger.hidden = true
    account.hidden = false
    reset.hidden = false
    trail.replaceChildren()
    picker.replaceChildren()
    picker.parentElement.hidden = reached() === 0
    for (const detail of account.querySelectorAll('details')) {
      detail.open = detail.closest('[data-step]').matches('[data-step="conciliacao"], [data-step="versao"]')
    }
    steps.slice(0, reached() + 1).forEach(([id, label, note], index) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.value = id
      const completed = index < reached()
      button.classList.toggle('completed', completed)
      const mark = id === 'assinaturas' ? '<svg aria-hidden="true"><use href="#pen"/></svg>' : completed ? '✓' : ''
      button.innerHTML = `<span class="check" aria-hidden="true">${mark}</span>
        <span>${label}<small>${note}</small></span>`
      button.addEventListener('click', () => showStep(id))
      trail.append(button)
      picker.add(new Option(label, id))
    })
    showStep(stage, false)
    title.focus({ preventScroll: true })
    account.scrollIntoView({ block: 'nearest' })
  }

  entries.forEach(([name, city, stage], index) => {
    const row = document.createElement('button')
    row.type = 'button'
    row.className = 'columns record'
    const published = stage === 'publicada'
    const mood = published ? 'done' : stage === 'aprovacao' ? 'pending' : 'active'
    const letters = name.split(' ').map((word) => word[0]).join('')
    row.innerHTML = `<span class="condo-name"><span class="initials" aria-hidden="true">${letters}</span>
      <span>${name}<small>${city}</small></span></span>
      <span class="tag ${mood}">${steps[stepIndex(stage)][1]}</span>
      <span class="sign-status">${published ? 'Aguardando' : '—'}</span>
      <span class="owner">Financeiro</span>
      <svg aria-hidden="true"><use href="#chevron"/></svg>`
    row.addEventListener('click', () => openAccount(index))
    ledger.querySelector('.records').append(row)
    rows.push({ row, text: clean(`${name} ${city}`), stage })
  })
  for (const [id, label] of [['', 'Todas'], ...steps.slice(0, 4)]) {
    const button = document.createElement('button')
    button.type = 'button'
    button.value = id
    const count = entries.filter((entry) => !id || entry[2] === id).length
    button.textContent = `${id === 'publicada' ? 'Publicadas' : label} ${count}`
    button.addEventListener('click', () => {
      filter = id
      updateList()
    })
    filters.append(button)
    filterButtons.push(button)
  }
  search.addEventListener('input', updateList)
  ledger.querySelector('.no-records button').addEventListener('click', () => showList(true))
  reset.addEventListener('click', () => showList(true))
  account.querySelector('.go-back').addEventListener('click', () => showList(false))
  for (const button of account.querySelectorAll('[data-open]')) {
    button.addEventListener('click', () => showStep(button.dataset.open))
  }
  picker.addEventListener('change', () => showStep(picker.value, false))
  next.addEventListener('click', () => showStep(next.value))
  updateList()
}

function prepareMeeting(panel) {
  const views = panel.querySelectorAll('[data-view]')
  const screens = panel.querySelectorAll('[data-screen]')
  const radios = panel.querySelectorAll('input[type="radio"]')
  const review = panel.querySelector('[data-review]')
  const choice = panel.querySelector('.choice strong')
  const reset = panel.querySelector('.sim-bar [data-reset]')
  const returns = panel.querySelectorAll('[data-return]')
  let ballot = 'votar'

  function show(view, focus = false) {
    for (const button of views) {
      if (button.dataset.view === view) button.setAttribute('aria-current', 'page')
      else button.removeAttribute('aria-current')
    }
    const screen = view === 'votar' ? ballot : view
    reset.hidden = screen === 'votar' && review.disabled
    for (const page of screens) page.hidden = page.dataset.screen !== screen
    const submitted = ballot === 'recibo'
    for (const button of returns) button.textContent = submitted ? 'Ver recibo' : 'Voltar à votação'
    panel.querySelector('.agenda .tag').textContent = submitted ? 'Voto simulado' : 'Votação aberta'
    if (focus) {
      const paper = panel.querySelector('.work-paper')
      const target = paper.querySelector('[data-screen]:not([hidden]) h5') || paper.querySelector('input:checked') || paper.querySelector('input')
      target.focus({ preventScroll: true })
      paper.scrollIntoView({ block: 'nearest' })
    }
  }

  function clear() {
    for (const radio of radios) radio.checked = false
    choice.textContent = ''
    review.disabled = true
  }

  for (const button of views) button.addEventListener('click', () => show(button.dataset.view))
  for (const button of returns) button.addEventListener('click', () => show('votar', true))
  for (const radio of radios) {
    radio.addEventListener('change', () => {
      review.disabled = false
      reset.hidden = false
    })
  }
  review.addEventListener('click', () => {
    const selected = panel.querySelector('input:checked')
    if (!selected) return
    choice.textContent = selected.value
    ballot = 'rever'
    show('votar', true)
  })
  panel.querySelector('[data-change]').addEventListener('click', () => {
    ballot = 'votar'
    show('votar', true)
  })
  panel.querySelector('[data-confirm]').addEventListener('click', () => {
    clear()
    ballot = 'recibo'
    show('votar', true)
  })
  for (const button of panel.querySelectorAll('[data-reset]')) {
    button.addEventListener('click', () => {
      clear()
      ballot = 'votar'
      panel.querySelectorAll('details').forEach((entry, i) => { entry.open = i === 0 })
      show('votar', true)
    })
  }
  clear()
  show('votar')
}

function prepareProposal(section) {
  const form = section.querySelector('form')
  const review = section.querySelector('.review')
  const city = form.querySelector('#cidade')
  const other = form.querySelector('#municipio')
  const inputs = [...form.querySelectorAll('input, select')]

  function syncCity() {
    other.disabled = city.value !== 'outra'
    other.parentElement.hidden = other.disabled
    if (other.disabled) {
      other.value = ''
      clearError(other)
    }
  }

  function clearError(field) {
    field.removeAttribute('aria-invalid')
    const hint = document.getElementById(`erro-${field.id}`)
    if (hint) hint.textContent = ''
  }

  function validate(field) {
    if (field.disabled || !field.required) return ''
    const value = field.value.trim()
    if (field === city) return value ? '' : 'Selecione a cidade do condomínio.'
    if (field.id === 'telefone') {
      const digits = value.replace(/\D/g, '')
      const national = digits.length > 11 ? digits.replace(/^55/, '') : digits
      if (
        !/^\+?[0-9() .-]+$/.test(value) ||
        !/^[1-9]{2}(?:9\d{8}|[2-5]\d{7})$/.test(national) ||
        /^(\d)\1+$/.test(national)
      ) {
        return 'Inclua o DDD e um número de 8 ou 9 dígitos.'
      }
    } else if (!/^\p{L}[\p{L}\p{M} .’'-]*\p{L}\.?$/u.test(value)) {
      return field === other
        ? 'Informe o nome da cidade.'
        : 'Informe seu nome com pelo menos duas letras.'
    }
    return ''
  }

  for (const input of inputs) {
    input.addEventListener('input', () => clearError(input))
  }
  city.addEventListener('change', syncCity)

  // Sem campos nomeados e sem destino de rede. O resumo só existe nesta página.
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    syncCity()
    let invalid
    for (const input of inputs) {
      clearError(input)
      const error = validate(input)
      if (!error) continue
      invalid ??= input
      input.setAttribute('aria-invalid', 'true')
      document.getElementById(`erro-${input.id}`).textContent = error
    }
    if (invalid) {
      invalid.focus()
      return
    }
    for (const output of review.querySelectorAll('[data-field]')) {
      const key = output.dataset.field
      const field = key === 'cidade' && !other.disabled ? other : form.querySelector(`#${key}`)
      output.textContent = field.value.trim() || 'Não informado'
    }
    form.hidden = true
    review.hidden = false
    review.querySelector('h3').focus()
  })

  function edit(clear, focus = true) {
    if (clear) {
      form.reset()
      syncCity()
      for (const input of inputs) clearError(input)
    }
    for (const output of review.querySelectorAll('dd')) output.textContent = ''
    review.hidden = true
    form.hidden = false
    if (focus) form.querySelector('#nome').focus()
  }

  review.querySelector('.edit').addEventListener('click', () => edit(false))
  review.querySelector('.clear').addEventListener('click', () => edit(true))
  window.addEventListener('pagehide', () => edit(true, false))
  form.noValidate = true
  syncCity()
  form.hidden = false
}

prepareProposal(document.querySelector('#proposta'))
prepareOne(document.querySelector('#semog-one'))

function prepareFloors(section) {
  const stops = section.querySelector('.stops')
  if (!stops) return
  for (const floor of section.querySelectorAll('.processes details')) {
    const pin = document.createElement('button')
    pin.type = 'button'
    pin.setAttribute('aria-label', floor.querySelector('summary').textContent)
    pin.setAttribute('aria-controls', floor.id)
    const sync = () => pin.setAttribute('aria-expanded', String(floor.open))
    sync()
    floor.addEventListener('toggle', sync)
    pin.addEventListener('click', () => {
      floor.open = !floor.open
      if (floor.open) floor.scrollIntoView({ block: 'nearest' })
    })
    stops.append(pin)
  }
  stops.hidden = false
}

prepareFloors(document.querySelector('#rotina'))
