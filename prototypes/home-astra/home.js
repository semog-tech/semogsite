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

// Os relatos continuam no HTML. Apenas o documento demonstrativo depende de JavaScript.
function prepareOne(section) {
  const topics = section.querySelector('.topics')
  const tabs = [...topics.querySelectorAll('button')]
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')))
  const theater = section.querySelector('.theater')
  const frames = new Map(
    [...theater.querySelectorAll('[data-frame]')].map((frame) => [frame.dataset.frame, frame]),
  )
  const back = theater.querySelector('[data-back]')
  const vote = theater.querySelector('#voto-local')
  const trail = []
  let activePanel
  let current

  function showFrame(key, focus = true) {
    const frame = frames.get(key)
    if (current) current.hidden = true
    current = frame
    if (key !== 'revisao') vote.textContent = ''
    if (frame.querySelector('[data-reset]')) trail.length = 0
    back.hidden = !trail.length
    for (const item of activePanel.querySelectorAll('[data-scene]')) {
      if (item.dataset.scene === frame.dataset.step) item.setAttribute('aria-current', 'step')
      else item.removeAttribute('aria-current')
    }
    frame.hidden = false
    if (focus) frame.querySelector('h4').focus({ preventScroll: true })
  }

  function selectTopic(index, focusDocument = false) {
    activePanel = panels[index]
    trail.length = 0
    tabs.forEach((tab, i) => {
      tab.tabIndex = i === index ? 0 : -1
      tab.setAttribute('aria-selected', String(i === index))
      panels[i].hidden = i !== index
    })
    activePanel.append(theater)
    showFrame(activePanel.id.slice(4), focusDocument)
  }

  tabs.forEach((tab, index) => {
    panels[index].setAttribute('role', 'tabpanel')
    panels[index].setAttribute('aria-labelledby', tab.id)
    tab.addEventListener('click', () => selectTopic(index))
    tab.addEventListener('keydown', (event) => {
      const last = tabs.length - 1
      const target = {
        ArrowRight: index === last ? 0 : index + 1,
        ArrowLeft: index === 0 ? last : index - 1,
        Home: 0,
        End: last,
      }[event.key]
      if (target === undefined) return
      event.preventDefault()
      selectTopic(target)
      tabs[target].focus({ preventScroll: true })
    })
  })

  for (const [key, frame] of frames) {
    const heading = frame.querySelector('h4')
    heading.tabIndex = -1
    const ids = [...frame.querySelectorAll('p, dl')].map((element, i) => {
      element.id = `resumo-${key}-${i}`
      return element.id
    })
    heading.setAttribute('aria-describedby', ['demo-label', ...ids].join(' '))
  }

  theater.addEventListener('click', (event) => {
    const button = event.target.closest('button')
    if (!button) return
    const { next, topic } = button.dataset
    if (topic)
      selectTopic(
        panels.findIndex((panel) => panel.id === `one-${topic}`),
        true,
      )
    else if (button === back) showFrame(trail.pop())
    else if (button.hasAttribute('data-reset')) showFrame(activePanel.id.slice(4))
    else if (next) {
      if (button.hasAttribute('data-choice')) vote.textContent = button.textContent
      trail.push(current.dataset.frame)
      showFrame(next)
    }
  })

  selectTopic(0)
  section.classList.add('interactive')
  topics.hidden = false
  theater.hidden = false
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
