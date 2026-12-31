'use client'
import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { type ReactNode, useEffect } from 'react'
import { ScrollTrigger } from './gsap'
import { useReducedHeavy } from './useReducedHeavy'

let ativo: Lenis | null = null

/** A rolagem suave em uso, ou `null` com movimento reduzido. */
export const rolagemSuave = () => ativo

/**
 * Leva à seção do endereço (`/solucoes#aplicativo`). A rolagem suave interrompe
 * o salto do navegador, e as cenas presas mudam a altura da página depois dele;
 * por isso repete enquanto a página se monta, até a pessoa rolar.
 */
function irParaAncora() {
  const id = window.location.hash.slice(1)
  if (!id) return
  const ir = () => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  const prazos = [60, 400, 1000].map((ms) => setTimeout(ir, ms))
  const eventos = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  const parar = () => {
    prazos.forEach(clearTimeout)
    for (const evento of eventos) window.removeEventListener(evento, parar)
  }
  for (const evento of eventos) window.addEventListener(evento, parar, { passive: true })
  return parar
}

/**
 * Smooth scroll (Lenis) ligado ao ScrollTrigger. Efeito pesado: não
 * inicializa sob prefers-reduced-motion (semog.js:95-119).
 */
export function LenisProvider({ children }: { children: ReactNode }) {
  const reduceHeavy = useReducedHeavy()
  const pathname = usePathname()

  // biome-ignore lint/correctness/useExhaustiveDependencies: roda a cada troca de página
  useEffect(irParaAncora, [pathname])

  useEffect(() => {
    if (reduceHeavy) return

    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    ativo = lenis
    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    lenis.on('scroll', ScrollTrigger.update)

    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      if (ativo === lenis) ativo = null
    }
  }, [reduceHeavy])

  return <>{children}</>
}
