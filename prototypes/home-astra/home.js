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

const stops = document.querySelector('.stops')
const floors = Array.from(document.querySelectorAll('.floors details'))
const pins = floors.map((floor) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.setAttribute('aria-label', floor.querySelector('summary').textContent)
  button.setAttribute('aria-controls', floor.id)
  button.innerHTML = '<svg aria-hidden="true"><use href="#plus"/></svg>'
  button.addEventListener('click', () => {
    floor.open = !floor.open
    const bounds = floor.getBoundingClientRect()
    if (floor.open && (bounds.bottom > window.innerHeight || bounds.top < 0)) {
      floor.scrollIntoView({ block: 'center' })
    }
  })
  floor.addEventListener('toggle', syncFloors)
  stops.append(button)
  return button
})

const lift = document.createElement('span')
lift.className = 'lift'
lift.setAttribute('aria-hidden', 'true')
stops.append(lift)

function syncFloors() {
  const open = floors.findIndex((floor) => floor.open)
  pins.forEach((pin, index) => {
    pin.setAttribute('aria-expanded', String(index === open))
  })
  lift.style.opacity = open === -1 ? '0' : '1'
  if (open !== -1) lift.style.transform = `translateY(${(100 * open) / (pins.length - 1)}%)`
}
syncFloors()
stops.hidden = false

// Os quatro relatos ficam legíveis no HTML mesmo sem a demonstração.
function prepareOne(section) {
  const topics = section.querySelector('.topics')
  const tabs = Array.from(topics.querySelectorAll('button'))
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')))
  const scenes = section.querySelectorAll('[data-art]')
  const replay = section.querySelector('.replay')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let activePanel = 0
  let activeStep = 0
  let timer
  let paused = false

  function stop(pause = false) {
    clearTimeout(timer)
    timer = undefined
    paused = pause
    replay.classList.remove('playing')
    replay.querySelector('span').textContent = pause ? 'Continuar' : 'Ver sequência'
  }

  function selectStep(index, restart = false) {
    activeStep = index
    const steps = panels[activePanel].querySelectorAll('li')
    const scene = steps[index].dataset.scene
    steps.forEach((item, i) => {
      item.querySelector('button').setAttribute('aria-pressed', String(i === index))
    })
    for (const art of scenes) {
      if (restart && art.dataset.art === scene && art.classList.contains('current')) {
        for (const motion of art.getAnimations({ subtree: true })) {
          motion.currentTime = 0
          motion.play()
        }
      }
      art.classList.toggle('current', art.dataset.art === scene)
    }
  }

  // Uma passagem por tema. Escolher qualquer etapa devolve o controle ao visitante.
  function play(index) {
    selectStep(index, !paused && index === 0)
    if (index === panels[activePanel].querySelectorAll('li').length - 1) {
      stop()
      return
    }
    paused = false
    replay.classList.add('playing')
    replay.querySelector('span').textContent = 'Pausar'
    timer = setTimeout(() => play(activeStep + 1), 3400)
  }

  function selectTopic(index, animate) {
    stop()
    activePanel = index
    tabs.forEach((tab, i) => {
      tab.tabIndex = i === index ? 0 : -1
      tab.setAttribute('aria-selected', String(i === index))
      panels[i].hidden = i !== index
    })
    if (animate && !reduceMotion.matches) play(0)
    else selectStep(0)
  }

  tabs.forEach((tab, index) => {
    const panel = panels[index]
    panel.setAttribute('role', 'tabpanel')
    panel.setAttribute('aria-labelledby', tab.id)
    panel.querySelectorAll('li').forEach((item, step) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = item.textContent
      button.addEventListener('click', () => {
        stop()
        selectStep(step)
      })
      item.replaceChildren(button)
    })
    tab.addEventListener('click', (event) => selectTopic(index, event.detail > 0))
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
      selectTopic(target, false)
      tabs[target].focus({ preventScroll: true })
    })
  })

  replay.addEventListener('click', () => {
    if (timer !== undefined) stop(true)
    else play(paused ? activeStep : 0)
  })
  reduceMotion.addEventListener('change', () => stop())
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer !== undefined) stop(true)
  })

  selectTopic(0, false)
  section.classList.add('interactive')
  topics.hidden = false
  section.querySelector('.theater').hidden = false
}

prepareOne(document.querySelector('#semog-one'))
