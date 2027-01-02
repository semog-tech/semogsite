'use client'
import { useEffect, useRef } from 'react'

/** Proporção da janela no guia de marca: 10 × 25, com vão de 4,47 × 5,1. */
const PROPORCAO = { alto: 2.5, vaoX: 0.447, vaoY: 0.51 }

/**
 * Quanto a malha entra por baixo da próxima seção (`bottom` de `.jan-passagem`).
 * Terminando rente, a altura fracionada deixava um fio do degradê entre as
 * janelas e o fundo claro.
 */
const SOBRA = 4

/** Sorteio fixo por posição: a mesma janela tem sempre a mesma sorte. */
function sorte(coluna: number, linha: number): number {
  const n = Math.sin(coluna * 127.1 + linha * 311.7) * 43758.5453
  return n - Math.floor(n)
}

/**
 * Malha de janelas do guia de marca, desenhada em canvas e ligada à rolagem:
 * dissolve uma seção na seguinte. `cor` é o fundo da próxima; há poucas janelas
 * no alto e quase todas embaixo.
 *
 * É enfeite (`aria-hidden`). Com `prefers-reduced-motion`, mostra o desenho
 * pronto, parado.
 */
export function Janelas({ cor, className }: { cor: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const tela = ref.current
    const ctx = tela?.getContext('2d')
    if (!tela || !ctx) return
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let quadro = 0
    let visivel = false

    const desenha = () => {
      quadro = 0
      const caixa = tela.getBoundingClientRect()
      if (!caixa.width) return
      const densidade = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(caixa.width * densidade)
      const h = Math.round(caixa.height * densidade)
      if (tela.width !== w || tela.height !== h) {
        tela.width = w
        tela.height = h
      }
      ctx.setTransform(densidade, 0, 0, densidade, 0, 0)
      ctx.clearRect(0, 0, caixa.width, caixa.height)
      ctx.fillStyle = cor

      const largo = caixa.width < 700 ? 9 : 14
      const passoX = largo * (1 + PROPORCAO.vaoX)
      const alto = largo * PROPORCAO.alto
      const passoY = alto + largo * PROPORCAO.vaoY
      const colunas = Math.ceil(caixa.width / passoX)
      const base = caixa.height - SOBRA
      const linhas = Math.ceil(base / passoY)
      const avanco = calmo
        ? 1
        : Math.min(
            1,
            Math.max(0, (innerHeight - caixa.top) / (innerHeight * 0.75 + caixa.height * 0.5)),
          )

      for (let c = 0; c < colunas; c++) {
        for (let l = 0; l < linhas; l++) {
          const s = sorte(c, l)
          // Conta de baixo para cima: a última linha entra por baixo da próxima seção.
          const y = base - (l + 1) * passoY + (passoY - alto)
          const cobre = (1 - (l + 0.4) / linhas) ** 1.5 * 1.15
          const luz = Math.min(1, Math.max(0, (cobre * avanco - s * 0.98) / 0.1))
          if (luz <= 0.01) continue
          ctx.globalAlpha = luz
          ctx.fillRect(c * passoX, y, largo, l === 0 ? alto + SOBRA : alto)
        }
      }
    }
    const pede = () => {
      if (visivel && !quadro) quadro = requestAnimationFrame(desenha)
    }

    const olho = new IntersectionObserver(
      ([e]) => {
        visivel = e.isIntersecting
        pede()
      },
      { rootMargin: '80px' },
    )
    olho.observe(tela)
    const medida = new ResizeObserver(pede)
    medida.observe(tela)
    if (!calmo) window.addEventListener('scroll', pede, { passive: true })
    return () => {
      cancelAnimationFrame(quadro)
      olho.disconnect()
      medida.disconnect()
      window.removeEventListener('scroll', pede)
    }
  }, [cor])

  // O `aria-hidden` fica no invólucro: o Biome trata `<canvas>` como focável.
  return (
    <div aria-hidden="true" className={className}>
      <canvas ref={ref} className="block h-full w-full" />
    </div>
  )
}
