'use client'

import { useEffect, useState } from 'react'

type Item = { id: string; titulo: string }

/** Índice do artigo. No computador acompanha a leitura; no celular abre e fecha. */
export function Indice({ itens }: { itens: Item[] }) {
  const [atual, setAtual] = useState<string | null>(null)

  useEffect(() => {
    const ler = () => {
      let ultimo: string | null = null
      for (const { id } of itens) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < innerHeight * 0.35) ultimo = id
      }
      setAtual(ultimo)
    }
    ler()
    window.addEventListener('scroll', ler, { passive: true })
    window.addEventListener('resize', ler)
    return () => {
      window.removeEventListener('scroll', ler)
      window.removeEventListener('resize', ler)
    }
  }, [itens])

  const lista = (
    <ul>
      {itens.map(({ id, titulo }) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={atual === id ? 'location' : undefined}>
            {titulo}
          </a>
        </li>
      ))}
    </ul>
  )

  return (
    <>
      <nav className="indice" aria-label="Neste artigo">
        <p>Neste artigo</p>
        {lista}
      </nav>
      <details className="indice-celular">
        <summary>Neste artigo</summary>
        {lista}
      </details>
    </>
  )
}
