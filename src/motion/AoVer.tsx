'use client'
import { type ElementType, type ReactNode, type Ref, useEffect, useRef } from 'react'

/**
 * Marca `data-anima="espera"` no que ainda está abaixo da tela e troca para
 * `"vai"` quando entra. O movimento fica no CSS de quem usa. Sem JavaScript ou
 * com `prefers-reduced-motion`, o atributo nunca aparece e vale o estado final.
 */
export function AoVer({
  children,
  as: Tag = 'div',
  className,
}: {
  children: ReactNode
  as?: ElementType
  className?: string
}) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < innerHeight) return
    el.dataset.anima = 'espera'
    const olho = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return
        el.dataset.anima = 'vai'
        olho.disconnect()
      },
      { rootMargin: '0px 0px -18% 0px' },
    )
    olho.observe(el)
    return () => olho.disconnect()
  }, [])
  return (
    <Tag ref={ref as Ref<HTMLElement>} className={className}>
      {children}
    </Tag>
  )
}
