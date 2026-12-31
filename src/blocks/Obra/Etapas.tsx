'use client'
import { useEffect, useRef, useState } from 'react'
import { Destaque } from '@/components/ui/Destaque'
import type { ObraEtapasBlock as Props } from '@/types/blocks'
import { FOLHAS } from './Folhas'

/** Altura da tela, de cima para baixo, em que uma etapa passa a valer. */
const LINHA = 0.55

/**
 * Da planta à primeira assembleia. A linha avança de etapa em etapa com a
 * rolagem, e ao lado aparece o documento que cada uma entrega. Em tela estreita
 * o documento vem logo abaixo do texto. Sem JavaScript, tudo fica aceso.
 */
export function ObraEtapasBlock({ title, titleAccent, note, items }: Props) {
  const ref = useRef<HTMLOListElement>(null)
  const [atual, setAtual] = useState<number | null>(null)

  useEffect(() => {
    const lista = ref.current
    if (!lista) return
    const etapas = [...lista.children]
    const mede = () => {
      const passou = etapas.filter((e) => e.getBoundingClientRect().top < innerHeight * LINHA)
      setAtual(Math.max(0, passou.length - 1))
    }
    mede()
    const olho = new IntersectionObserver(mede, {
      rootMargin: `-${LINHA * 100}% 0px -${100 - LINHA * 100}% 0px`,
    })
    for (const e of etapas) olho.observe(e)
    // Quem pula para o fim da página e volta subindo chega pela última etapa.
    const chegada = new IntersectionObserver(mede)
    chegada.observe(lista)
    return () => {
      olho.disconnect()
      chegada.disconnect()
    }
  }, [])

  const fase = (i: number) =>
    atual === null ? undefined : i < atual ? 'passou' : i === atual ? 'atual' : 'vem'

  return (
    <section className="etapas">
      <h2>
        <Destaque texto={title} trecho={titleAccent} variant="brand" />
      </h2>
      <div className="etapas-grade">
        <ol ref={ref}>
          {items.map((item, i) => (
            <li key={item.title} data-fase={fase(i)}>
              <span className="etapas-ponto" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                  {item.icone.map((d) => (
                    <path key={d} d={d} />
                  ))}
                </svg>
              </span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <ul>
                {item.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <div className="etapas-folha" aria-hidden="true">
                {FOLHAS[i]}
              </div>
            </li>
          ))}
        </ol>
        <div className="etapas-mesa" aria-hidden="true">
          {FOLHAS.map((folha, i) => (
            <div key={folha.key} data-fase={fase(i) ?? (i === 0 ? 'atual' : 'vem')}>
              {folha}
            </div>
          ))}
        </div>
      </div>
      <p className="etapas-nota">{note}</p>
    </section>
  )
}
