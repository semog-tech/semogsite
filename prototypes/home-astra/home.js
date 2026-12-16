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

// A fachada noturna também fecha a página. Reaproveita o mesmo recurso sob demanda.
const hero = document.querySelector('.hero')
const period = hero.querySelector('.light-switch')
const buttons = period.querySelectorAll('button')
const captions = hero.querySelectorAll('.moments p')
const night = document.querySelector('#fachada-noturna').closest('picture').cloneNode(true)
const image = night.querySelector('img')
image.removeAttribute('id')
night.className = 'facade night'
night.setAttribute('aria-hidden', 'true')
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
      image.loading = 'eager'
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
