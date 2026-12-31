'use client'
import { useEffect, useRef, useState } from 'react'

/** Passa sozinha de um item ao outro enquanto está na tela, até alguém mexer. */
export function useVitrine(total: number, tempo: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [aberto, setAberto] = useState(0)
  const [mexeu, setMexeu] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || mexeu || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let relogio: ReturnType<typeof setInterval> | undefined
    const olho = new IntersectionObserver(
      ([e]) => {
        clearInterval(relogio)
        if (e.isIntersecting) relogio = setInterval(() => setAberto((i) => (i + 1) % total), tempo)
      },
      { threshold: 0.5 },
    )
    olho.observe(el)
    return () => {
      clearInterval(relogio)
      olho.disconnect()
    }
  }, [mexeu, total, tempo])

  const abre = (i: number) => {
    setMexeu(true)
    setAberto(i)
  }
  return { ref, aberto, abre }
}
