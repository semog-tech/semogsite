'use client'
import { type RefObject, useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from './gsap'
import { rolagemSuave } from './LenisProvider'
import { criaLeitorDeGesto } from './passo'

/** Folga nas pontas do palco, para o ScrollTrigger não o dar por encerrado. */
const FOLGA = 4

/** Onde a página para em cada passo. Nas pontas, já encostada na saída. */
function posicaoDoPasso(raiz: HTMLElement, i: number, total: number) {
  const inicio = raiz.getBoundingClientRect().top + window.scrollY
  const curso = raiz.offsetHeight - window.innerHeight
  if (i <= 0) return inicio + FOLGA
  if (i >= total - 1) return inicio + curso - FOLGA
  return inicio + (curso * (i + 0.5)) / total
}

function rolaAte(topo: number) {
  const suave = rolagemSuave()
  if (suave) suave.scrollTo(topo, { duration: 0.8 })
  else window.scrollTo({ top: topo, behavior: 'smooth' })
}

/**
 * Palco preso na tela (`position: sticky`, no CSS de quem usa) que troca de
 * passo com a rolagem. Põe `data-rola` e `--passos` em `ref`; sem JavaScript ou
 * com `prefers-reduced-motion`, nada disso aparece, `rola` é `false` e o
 * conteúdo fica em lista.
 *
 * Com roda ou trackpad, cada gesto anda um passo só, por mais forte que seja; no
 * primeiro e no último, o gesto seguinte sai do palco. `vaiPara` faz o mesmo
 * movimento, para as setas. Toque, teclado e barra de rolagem seguem livres.
 */
export function usePassos(ref: RefObject<HTMLElement | null>, total: number) {
  /** Passo para onde a página está indo; `null` quando ela já chegou. */
  const alvoRef = useRef<number | null>(null)
  const [atual, setAtual] = useState(0)
  const [rola, setRola] = useState(false)

  useEffect(() => {
    const raiz = ref.current
    if (!raiz || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let naTela = 0

    const mostra = (i: number) => {
      if (i === alvoRef.current) alvoRef.current = null
      naTela = i
      setAtual(i)
    }

    raiz.dataset.rola = ''
    raiz.style.setProperty('--passos', String(total))
    setRola(true)

    const gesto = criaLeitorDeGesto()
    let rodaEm = Number.NEGATIVE_INFINITY
    let saindo = 0
    const dentro = () => {
      const { top, bottom } = raiz.getBoundingClientRect()
      return top <= 0 && bottom >= window.innerHeight
    }
    const vai = (i: number) => {
      alvoRef.current = i
      rolaAte(posicaoDoPasso(raiz, i, total))
    }
    // Quem chega embalado pela roda para no passo da ponta, em vez de atravessar.
    // Um salto que cruzou o palco inteiro já está do outro lado: não puxa de volta.
    const chega = (i: number) => {
      saindo = 0
      if (!rolagemSuave() || performance.now() - rodaEm > 1300 || !dentro()) return
      gesto.usa(performance.now())
      vai(i)
    }
    const naRoda = (e: WheelEvent) => {
      if (e.ctrlKey || !rolagemSuave() || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const agora = performance.now()
      rodaEm = agora
      if (!dentro()) return
      const sentido = Math.sign(e.deltaY)
      if (!sentido || sentido === saindo) return
      saindo = 0
      const empurrou = gesto.le(e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY, agora)
      // A meio caminho de um passo, o próximo parte dele, não do que ainda está na tela.
      const indo = rolagemSuave()?.isScrolling === 'smooth' ? alvoRef.current : null
      const proximo = (indo ?? naTela) + sentido
      if (empurrou && (proximo < 0 || proximo >= total)) {
        saindo = sentido
        return
      }
      e.preventDefault()
      e.stopImmediatePropagation()
      if (empurrou) vai(proximo)
    }
    // Clique ou tecla (um link para o formulário, por exemplo) não é embalo da roda.
    const esqueceRoda = () => {
      rodaEm = Number.NEGATIVE_INFINITY
    }
    window.addEventListener('pointerdown', esqueceRoda)
    window.addEventListener('keydown', esqueceRoda)
    // Na captura, para decidir antes da rolagem suave.
    window.addEventListener('wheel', naRoda, { capture: true, passive: false })

    const gatilho = ScrollTrigger.create({
      trigger: raiz,
      start: 'top top',
      end: 'bottom bottom',
      onEnter: () => chega(0),
      onEnterBack: () => chega(total - 1),
      onUpdate: ({ progress }) => mostra(Math.min(total - 1, Math.floor(progress * total))),
    })
    // A lista virou palco e mudou a altura da página: os gatilhos de baixo remedem.
    ScrollTrigger.refresh()
    // Quem abriu a página por um link de seção parou antes de ela crescer.
    const destino = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
    let desmontou = false
    if (destino)
      document.fonts.ready.then(() => {
        const mexeu = rodaEm > 0 || navigator.userActivation?.hasBeenActive
        if (!desmontou && !mexeu) destino.scrollIntoView({ behavior: 'instant' })
      })

    return () => {
      desmontou = true
      window.removeEventListener('pointerdown', esqueceRoda)
      window.removeEventListener('keydown', esqueceRoda)
      window.removeEventListener('wheel', naRoda, { capture: true })
      gatilho.kill()
      delete raiz.dataset.rola
      setRola(false)
    }
  }, [ref, total])

  const vaiPara = (i: number) => {
    const raiz = ref.current
    if (!raiz) return
    alvoRef.current = i
    rolaAte(posicaoDoPasso(raiz, i, total))
  }

  return { atual, rola, vaiPara }
}
