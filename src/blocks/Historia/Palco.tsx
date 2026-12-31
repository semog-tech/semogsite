'use client'
import { type ReactNode, useEffect, useRef } from 'react'
import { Setas } from '@/components/ui/Setas'
import { gsap, ScrollTrigger } from '@/motion/gsap'
import { usePassos } from '@/motion/usePassos'

/** Cores do céu, da noite ao dia. A primeira e a última são os fundos fixos. */
const CEU = ['#0a102e', '#2a3f96', '#a3cbe8', '#f2f4f9']

/**
 * Prende a história na tela e troca o marco conforme a rolagem (`usePassos`): o
 * ano gira até o próximo, a foto nova sobe da base e o texto muda.
 *
 * Na chegada, a tela inteira amanhece: a seção da frase (`.manifesto`) e a da
 * história dividem a mesma cor, que muda com a rolagem.
 *
 * Sem JS ou com `prefers-reduced-motion`, os marcos continuam em lista.
 */
export function Palco({ anos, children }: { anos: number[]; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const anoRef = useRef<HTMLParagraphElement>(null)
  const contaRef = useRef({ ano: anos[0] })
  const { atual, rola, vaiPara } = usePassos(ref, anos.length)

  useEffect(() => {
    const raiz = ref.current
    const visor = anoRef.current
    if (!raiz || !visor || !rola) return
    const conta = contaRef.current
    raiz.querySelectorAll<HTMLElement>('.hist-marco').forEach((marco, n) => {
      marco.dataset.fase = n < atual ? 'passou' : n === atual ? 'atual' : 'vem'
    })
    gsap.to(conta, {
      ano: anos[atual],
      duration: 0.9,
      ease: 'power3.out',
      overwrite: true,
      onUpdate: () => {
        visor.textContent = String(Math.round(conta.ano))
      },
    })
  }, [anos, atual, rola])

  useEffect(() => {
    const pagina = ref.current?.closest('main') ?? document.body
    const frase = pagina.querySelector('.manifesto')
    if (!frase || !rola) return
    const cor = gsap.utils.interpolate(CEU)
    const amanhecer = (dia: number) => {
      pagina.style.setProperty('--ceu', cor(dia))
      pagina.style.setProperty('--dia', String(dia))
    }
    const ceu = ScrollTrigger.create({
      trigger: frase,
      start: 'bottom 84%',
      end: 'bottom 46%',
      onUpdate: ({ progress }) => amanhecer(progress),
      onRefresh: ({ progress }) => amanhecer(progress),
    })
    return () => {
      ceu.kill()
      pagina.style.removeProperty('--ceu')
      pagina.style.removeProperty('--dia')
    }
  }, [rola])

  return (
    <div ref={ref} className="hist">
      <div className="hist-palco">
        <p ref={anoRef} className="hist-ano" aria-hidden="true">
          {anos[0]}
        </p>
        {children}
        <Setas atual={atual} total={anos.length} nome="marco" vaiPara={vaiPara} />
      </div>
    </div>
  )
}
